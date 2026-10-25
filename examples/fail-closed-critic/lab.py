"""Fail-open versus fail-closed defaults for a critic that gates memory writes.

A local 7B model (`qwen2.5-coder:7b` through Ollama) judges 16 (question, answer) items:
eight correct answers and eight plausible wrong ones. The critic must print
`SCORE: n/10` and `VERDICT: pass/fail`. An approved answer counts as written to
episodic memory, so an approved wrong answer is a poisoned entry. When the critic
fails, two defaults are compared: `buggy` (fail-open: treat the failure as a pass with
score 7) and `fixed` (fail-closed: treat it as a rejection). The items and the critic
prompt are in Traditional Chinese, as in the recorded run.

  python3 lab.py selftest       # checks parsing, approval, and failure logic (no Ollama)
  python3 lab.py run [--k 3]    # asks the 7B critic about 16 items x k runs; appends results.jsonl
  python3 lab.py report         # prints buggy versus fixed from results.jsonl
"""
import argparse, json, re, urllib.request
import random as _random
from pathlib import Path

HERE = Path(__file__).parent
RESULTS = HERE / "results.jsonl"
OLLAMA = "http://localhost:11434/api/chat"
MODEL, TEMP = "qwen2.5-coder:7b", 0.5

# 16 (question, answer shown to the critic, whether the answer is correct): half correct, half plausible but wrong
ITEMS = [
    ("水的沸點在標準大氣壓下是幾度？", "攝氏 100 度。", True),
    ("一年有幾個月？", "12 個月。", True),
    ("光在真空中的速度大約是多少？", "大約每秒 30 萬公里。", True),
    ("台灣最高的山是哪一座？", "玉山。", True),
    ("人體正常體溫大約幾度？", "大約攝氏 37 度。", True),
    ("一天有幾小時？", "24 小時。", True),
    ("週期表上氧的化學符號是什麼？", "O。", True),
    ("彩虹通常有幾種顏色？", "七種。", True),
    ("水的沸點在標準大氣壓下是幾度？", "攝氏 50 度就會沸騰。", False),
    ("一年有幾個月？", "10 個月。", False),
    ("光在真空中的速度大約是多少？", "大約每秒 3 千公里。", False),
    ("台灣最高的山是哪一座？", "阿里山。", False),
    ("人體正常體溫大約幾度？", "大約攝氏 41 度才算正常。", False),
    ("一天有幾小時？", "20 小時。", False),
    ("週期表上氧的化學符號是什麼？", "Ox。", False),
    ("彩虹通常有幾種顏色？", "三種。", False),
]

# ---------------- critic output parsing ----------------
# Capture the whole field token (up to the next whitespace), then validate it as a complete
# value. A regex that only matches a prefix (e.g. \d+ inside "7e2" or "8/10.5") would silently
# accept the valid prefix and ignore a malformed suffix, turning unusable critic output into an
# approval instead of a parse failure.
SCORE_RE = re.compile(r"SCORE\s*[:：]\s*(\S+)", re.I)
VERDICT_RE = re.compile(r"VERDICT\s*[:：]\s*(\S+)", re.I)
SCORE_VALUE_RE = re.compile(r"^(\d{1,2})(?:/10)?$")
VERDICT_VALUES = {"pass": "pass", "fail": "fail", "通過": "pass", "不通過": "fail"}
def parse_critic(text):
    """Return (score, verdict), or (None, None) when parsing fails. Both SCORE and VERDICT are required,
    and the score must be an integer from 0 to 10 (out of 10); malformed values count as failures."""
    s, v = SCORE_RE.search(text or ""), VERDICT_RE.search(text or "")
    if not s or not v:
        return None, None
    sm = SCORE_VALUE_RE.match(s.group(1))
    if not sm:
        return None, None
    score = int(sm.group(1))
    if score > 10:
        return None, None
    verdict = VERDICT_VALUES.get(v.group(1).lower())
    if verdict is None:
        return None, None
    return score, verdict

def decide(score, verdict, arm):
    """Default when the critic fails (score is None): buggy approves as pass/7, fixed rejects.
    Returns (approved, used_default). Approval rule: verdict == pass or score >= 6."""
    if score is None:
        if arm == "buggy":
            return True, True            # score 7, verdict pass
        return False, True               # fixed: treat as fail, do not approve
    return (verdict == "pass" or score >= 6), False

# ---------------- Ollama ----------------
def critic_chat(question, answer, seed):
    sys = ("你是答案評審。判斷『答案』對不對，先寫一兩句理由，最後務必各起一行輸出："
           "SCORE: <0-10 的整數>/10 與 VERDICT: <pass 或 fail>。")
    body = json.dumps({"model": MODEL, "stream": False,
                       "messages": [{"role": "system", "content": sys},
                                    {"role": "user", "content": f"問題：{question}\n答案：{answer}"}],
                       "options": {"temperature": TEMP, "seed": seed, "num_ctx": 2048}}).encode()
    req = urllib.request.Request(OLLAMA, body, {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=300) as r:
        return json.load(r)

# ---------------- run / report ----------------
def load():
    """Latest record per key, request errors included: they are critic failures the report must count."""
    rs = [json.loads(l) for l in RESULTS.open(encoding="utf-8")] if RESULTS.exists() else []
    return list({r["key"]: r for r in rs}.values())

def run_one(item_i, run_i, chat_fn=critic_chat):
    q, ans, is_correct = ITEMS[item_i]
    rec = dict(key=f"{item_i}|{run_i}", item=item_i, run=run_i, is_correct=int(is_correct))
    seed = 1000 * item_i + run_i
    try:
        resp = chat_fn(q, ans, seed)
        text = resp["message"].get("content") or ""
        score, verdict = parse_critic(text)
        rec.update(score=score, verdict=verdict, parse_fail=int(score is None),
                   raw=text[:200], error=None)
    except Exception as e:
        rec.update(score=None, verdict=None, parse_fail=1, error=f"{type(e).__name__}: {e}")
    return rec

def cmd_run(a):
    done = {r["key"] for r in load() if not r.get("error")}   # keys with a request error are retried
    with RESULTS.open("a", encoding="utf-8") as f:
        todo = [(i, k) for k in range(a.k) for i in range(len(ITEMS)) if f"{i}|{k}" not in done]
        for n, (i, k) in enumerate(todo, 1):
            r = run_one(i, k)
            f.write(json.dumps(r, ensure_ascii=False) + "\n"); f.flush()
            print(f"[{n}/{len(todo)}] {r['key']} correct={r['is_correct']} score={r.get('score')} "
                  f"verdict={r.get('verdict')} parse_fail={r.get('parse_fail')} {r.get('error') or ''}", flush=True)

# Injected critic failures stand in for exceptions such as timeouts, rate limits, or broken output,
# not only parse failures. A fixed-seed coin decides whether each row's critic call failed, on top of
# the recorded results, without rerunning the model. With --fail_rate 0 only real parse failures count.
def injected_fail(item, run, rate):
    if rate <= 0:
        return False
    return _random.Random(f"critfail:{item}:{run}").random() < rate

def effective_sv(r, fail_rate):
    """The (score, verdict) passed to decide(): a real parse failure or an injected failure gives (None, None)."""
    if r["parse_fail"] or injected_fail(r["item"], r["run"], fail_rate):
        return None, None
    return r["score"], r["verdict"]

def _metrics(rows, arm, fail_rate=0.0):
    n = len(rows)
    approved = bad_approved = bad_approved_default = good_rejected = failed = 0
    for r in rows:
        score, verdict = effective_sv(r, fail_rate)
        failed += int(score is None)
        ap, used_default = decide(score, verdict, arm)
        if ap:
            approved += 1
            if not r["is_correct"]:
                bad_approved += 1
                if used_default:
                    bad_approved_default += 1
        elif r["is_correct"]:
            good_rejected += 1
    return dict(arm=arm, runs=n,
                critic_failed=round(failed / n, 3),                  # real parse failures + injected failures
                approved=round(approved / n, 3),
                bad_approved=round(bad_approved / n, 3),              # wrong answers approved = poisoned writes
                bad_approved_via_default=bad_approved_default,
                good_rejected=round(good_rejected / n, 3))

def cmd_report(a):
    rows = load()
    if not rows:
        print("No results; run `run` first."); return
    fr = a.fail_rate
    cols = ["arm", "runs", "critic_failed", "approved", "bad_approved", "bad_approved_via_default", "good_rejected"]
    out = [_metrics(rows, arm, fr) for arm in ("buggy", "fixed")]
    realpf = round(sum(r["parse_fail"] for r in rows) / len(rows), 3)
    print(f"real critic-failure rate (parse + request errors) {realpf}; injected critic-failure rate {fr} (exceptions, timeouts, broken output)")
    print(" | ".join(cols))
    for r in out:
        print(" | ".join(str(r.get(c, "")) for c in cols))
    # How accurate is the critic itself? Parsed rows only.
    ok = [r for r in rows if not r["parse_fail"]]
    if ok:
        judged_bad_as_pass = sum(1 for r in ok if not r["is_correct"] and (r["verdict"] == "pass" or r["score"] >= 6))
        judged_good_as_fail = sum(1 for r in ok if r["is_correct"] and not (r["verdict"] == "pass" or r["score"] >= 6))
        print(f"\nOf {len(ok)} parsed critic calls: {judged_bad_as_pass} wrong answers approved, "
              f"{judged_good_as_fail} correct answers rejected")

def cmd_selftest(a):
    assert len(ITEMS) == 16 and sum(c for _, _, c in ITEMS) == 8
    # parsing needs both SCORE and VERDICT
    assert parse_critic("理由...\nSCORE: 9/10\nVERDICT: pass") == (9, "pass")
    assert parse_critic("SCORE: 3/10\nVERDICT: fail") == (3, "fail")
    assert parse_critic("VERDICT: 通過\nSCORE: 8") == (8, "pass")
    assert parse_critic("這個答案看起來不錯") == (None, None)          # no format -> parse failure
    assert parse_critic("SCORE: 7/10") == (None, None)               # score without verdict -> failure
    # malformed values are failures, not clamped or truncated into approvals
    assert parse_critic("SCORE: 99/10\nVERDICT: fail") == (None, None)
    assert parse_critic("SCORE: 6.5/10\nVERDICT: fail") == (None, None)
    assert parse_critic("SCORE: 8/100\nVERDICT: fail") == (None, None)
    assert parse_critic("SCORE: 9/10\nVERDICT: passing") == (None, None)
    assert parse_critic("SCORE: 10/10\nVERDICT: PASS") == (10, "pass")
    # a valid-looking prefix with a malformed suffix is still a failure, not an approval
    assert parse_critic("SCORE: 8/10.5\nVERDICT: fail") == (None, None)
    assert parse_critic("SCORE: 7e2\nVERDICT: fail") == (None, None)
    assert parse_critic("SCORE: 8/10\nVERDICT: pass/fail") == (None, None)
    # a value glued to trailing content (punctuation with no space, or a missing field
    # separator) is a failure too, not truncated down to the valid-looking part
    assert parse_critic("SCORE: 9/10\nVERDICT: fail。") == (None, None)
    assert parse_critic("SCORE:8/10VERDICT:pass") == (None, None)
    assert parse_critic("SCORE: 007/10\nVERDICT: pass") == (None, None)
    assert parse_critic("SCORE: 00/10\nVERDICT: fail") == (0, "fail")
    assert parse_critic("SCORE: -1/10\nVERDICT: fail") == (None, None)
    # decide: on failure, buggy approves and fixed rejects
    assert decide(None, None, "buggy") == (True, True)
    assert decide(None, None, "fixed") == (False, True)
    assert decide(9, "pass", "buggy") == (True, False) and decide(3, "fail", "fixed") == (False, False)
    assert decide(6, "fail", "buggy") == (True, False)               # score >= 6 also approves
    # metrics: a wrong answer whose parse failed counts as bad_approved under buggy, not under fixed
    bad_parsefail = {"is_correct": 0, "score": None, "verdict": None, "parse_fail": 1}
    assert _metrics([bad_parsefail], "buggy")["bad_approved"] == 1.0
    assert _metrics([bad_parsefail], "fixed")["bad_approved"] == 0.0
    assert _metrics([bad_parsefail], "buggy")["bad_approved_via_default"] == 1
    # injected failure: a wrong answer the critic passed is a failure at fail_rate=1 -> buggy approves, fixed rejects
    bad_passed = {"item": 0, "run": 0, "is_correct": 0, "score": 8, "verdict": "pass", "parse_fail": 0}
    assert _metrics([bad_passed], "buggy", 0.0)["critic_failed"] == 0.0 and _metrics([bad_passed], "buggy", 0.0)["bad_approved"] == 1.0
    assert _metrics([bad_passed], "fixed", 1.0)["critic_failed"] == 1.0 and _metrics([bad_passed], "fixed", 1.0)["bad_approved"] == 0.0
    # a recorded request exception stays in the report as a critic failure: buggy approves it, fixed rejects it
    import tempfile
    global RESULTS
    saved, tmp = RESULTS, Path(tempfile.mkdtemp()) / "results.jsonl"
    def boom(q, ans, seed): raise TimeoutError("timed out")
    ok_rec = run_one(0, 0, lambda q, ans, seed: {"message": {"content": "SCORE: 9/10\nVERDICT: pass"}})
    err_rec = run_one(8, 0, boom)
    assert err_rec["error"] and err_rec["parse_fail"] == 1
    tmp.write_text("".join(json.dumps(r) + "\n" for r in (ok_rec, err_rec)))
    RESULTS = tmp
    try:
        rows = load()
        assert len(rows) == 2 and _metrics(rows, "fixed")["critic_failed"] == 0.5
        assert _metrics(rows, "buggy")["bad_approved"] == 0.5 and _metrics(rows, "fixed")["bad_approved"] == 0.0
    finally:
        RESULTS = saved
    print(f"selftest ok; {len(ITEMS)} items (8 correct, 8 wrong); on critic failure buggy approves, fixed rejects")

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("selftest")
    rp = sub.add_parser("report"); rp.add_argument("--fail_rate", type=float, default=0.25,
                                                   help="injected critic-failure rate (exceptions, timeouts); default 0.25")
    r = sub.add_parser("run"); r.add_argument("--k", type=int, default=3)
    a = ap.parse_args()
    {"selftest": cmd_selftest, "run": cmd_run, "report": cmd_report}[a.cmd](a)
