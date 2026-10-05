import subprocess
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import react_trace as rt

_README = Path(__file__).resolve().parent / "README.md"
_START = "<!-- actual-output:start -->"
_END = "<!-- actual-output:end -->"


def recorded_output(readme: str) -> str:
    start = readme.index(_START) + len(_START)
    end = readme.index(_END, start)
    lines = readme[start:end].strip("\n").splitlines()
    if lines and lines[0].startswith("```"):
        lines = lines[1:]
    if lines and lines[-1].startswith("```"):
        lines = lines[:-1]
    return "\n".join(lines) + "\n"


class ReactTraceTest(unittest.TestCase):
    def test_prior_does_not_search(self):
        trace = rt.run("two_hop", "reason_only")
        self.assertEqual(trace.steps, ())
        self.assertEqual(trace.answer, "volume")
        self.assertEqual(trace.stop, "prior")

    def test_two_hop_followup_uses_a_new_word_from_the_observation(self):
        trace = rt.run("two_hop", "grounded")
        self.assertEqual(len(trace.steps), 2)
        question = set(rt.tokens(rt.QUESTION))
        observed = set(rt.tokens(trace.steps[0].observation))
        followup = set(rt.tokens(trace.steps[1].query))
        self.assertTrue((observed - question) & followup)
        self.assertNotIn("keyboard", rt.QUESTION.lower())
        self.assertIn("keyboard", trace.steps[1].query.lower())
        self.assertEqual(trace.answer, "F14")
        self.assertIn("F14", trace.steps[1].observation)
        joined = " ".join(step.observation for step in trace.steps)
        self.assertIn(trace.answer, joined)

    def test_greedy_two_hop_also_reaches_the_later_passage(self):
        trace = rt.run("two_hop", "greedy")
        self.assertEqual(trace.answer, "F14")
        self.assertEqual(len(trace.steps), 2)

    def test_direct_passage_stops_after_one_search(self):
        trace = rt.run("direct", "grounded")
        self.assertEqual(len(trace.steps), 1)
        self.assertEqual(trace.answer, "F14")
        self.assertEqual(trace.stop, "answered")

    def test_missing_evidence_abstains_instead_of_repeating_the_belief(self):
        trace = rt.run("missing", "grounded")
        self.assertEqual(trace.answer, rt.ABSTAIN)
        self.assertNotEqual(trace.answer, rt.PRIOR)
        self.assertEqual(trace.stop, "abstained")
        self.assertEqual(trace.steps[-1].observation, rt.NO_MATCH)

    def test_trap_stop_rules_disagree(self):
        greedy = rt.run("trap", "greedy")
        grounded = rt.run("trap", "grounded")
        self.assertEqual(greedy.answer, "brightness")
        self.assertIn("brightness", greedy.steps[0].observation)
        self.assertEqual(len(greedy.steps), 1)
        self.assertEqual(grounded.answer, rt.ABSTAIN)
        self.assertNotEqual(greedy.answer, grounded.answer)
        self.assertEqual(grounded.steps[-1].observation, rt.NO_MATCH)

    def test_missing_redirect_records_the_unsuccessful_search(self):
        trace = rt.run("redirect_removed", "grounded")
        self.assertEqual(trace.answer, rt.ABSTAIN)
        self.assertEqual(len(trace.steps), 1)
        self.assertEqual(trace.steps[0].query, rt.QUESTION)
        self.assertEqual(trace.steps[0].observation, rt.NO_MATCH)
        self.assertNotIn("keyboard", trace.steps[0].query.lower())

    def test_pictures_match_the_program(self):
        try:
            from PIL import Image
            import render_figures
        except ImportError:
            self.skipTest("pillow is required to check the pictures")
        folder = Path(__file__).resolve().parent / "images"
        for name, fresh in render_figures.build_images().items():
            saved = Image.open(folder / name).convert("RGB")
            self.assertEqual(saved.size, fresh.size, name)
            self.assertEqual(list(saved.get_flattened_data()), list(fresh.get_flattened_data()), name)

    def test_readme_records_the_program_output(self):
        completed = subprocess.run(
            [sys.executable, str(Path(__file__).resolve().parent / "main.py")],
            check=True,
            capture_output=True,
            text=True,
        )
        self.assertEqual(recorded_output(_README.read_text()), completed.stdout)


if __name__ == "__main__":
    unittest.main()
