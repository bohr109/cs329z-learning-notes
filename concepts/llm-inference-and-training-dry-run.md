# LLM inference and training: a dry run

**Practical extension:** An English translation of the contributor's Heptabase card, [LLM 模型推論與預測Dry run](https://app.heptabase.com/a89a3ce3-b31d-485f-932a-9787a91aaa46/card/8f6737ba-6c9a-4aba-a5e3-a064bba6c668). The candidate probabilities, small network, and two training updates are teaching examples, not Stanford's examples or experimental results. Minor wording and heading edits clarify the original; the calculations are preserved.

**Course connection:** [Lecture 2: LLMs for Builders](../lectures/02-llms-for-builders.md), especially Parts 1–3 on decoding, architecture, and training. Read this after the lecture's explanation of next-token loss, or alongside [Forward pass and backward pass](forward-and-backward-pass.md) when you want to work through the numbers.

## 1. How do inference and training differ?

- **Inference:** Use the existing parameters to predict the next token, then select one and append it.
- **Training:** Use a target from the data to calculate an error, then adjust the parameters.

| Comparison | Inference | The training procedure illustrated here |
| --- | --- | --- |
| Main purpose | Generate a continuation | Improve predictions |
| Compute next-token probabilities? | Yes | Yes |
| Need a target token from the data? | Not during generation | Yes |
| Need to select a token? | Yes, during generation | Not to calculate the loss |
| Update model parameters? | Not during ordinary generation | Yes, using gradients |

## 2. Inference: predict, then select

Suppose the input is:

> The class was about to

### How does text become a prediction?

```text
Text: The class was about to
        ↓
[Preprocessing | outside the model]
  Tokenizer: split text into tokens and map them to IDs
        ↓
  Sequence of token IDs
        ↓
[LLM itself | treating logits as the output boundary]
  Embedding: look up a learnable vector for each ID
        ↓
  Vector representations and position information
  (the way they are combined depends on the model)
        ↓
  Multiple Transformer layers
    · Causal self-attention: incorporate the permitted context
    · Feed-forward network: transform features at each position
    (residual connections, normalization, and other details omitted)
        ↓
  Contextual representations at each position
        ↓
  Output projection (language-modeling head)
        ↓
  Logits for tokens in the vocabulary
        ↓ Take the logits at the last position in the current sequence
[Generation control | usually handled by code outside the model]
  Softmax: convert logits into next-token probabilities
        ↓
  Decoding strategy: select the next token
  (for example, greedy decoding or sampling)
        ↓
  Append the selected token ID to the sequence
        ├─ Stopping condition not met: return to the model and predict again
        └─ Display output: the tokenizer decodes the ID sequence into text
```

**Boundaries:**

1. The tokenizer converts between text and token IDs.
2. Embedding converts discrete token IDs into vectors; the model produces logits.
3. Generation control selects a token according to the decoding strategy.

### 2.1 The model predicts the next token

A token is a unit of text processed by the model. Text is first converted into token IDs. Given the context, the model computes raw scores for candidate next tokens, called **logits**. Softmax converts these scores into probabilities:

$$
p_i=\frac{e^{z_i}}{\sum_j e^{z_j}}
$$

Here:

- Let $z_i$ be the logit for candidate token $i$.
- Let $p_i$ be its predicted probability.
- The denominator sums the exponentiated scores of all candidates.

The lecture factors sequence probability into a product of token probabilities conditioned on their prefixes. That is the basis for predicting the next token from context; the candidates and probabilities below are this supplement's own example. [Lecture 2, PDF page 7](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=7).

Suppose we obtain:

| Candidate token | Probability |
| --- | --- |
| ` start` | 50% |
| ` begin` | 30% |
| ` end` | 15% |
| All other candidates combined | 5% |

For illustration, assume each displayed word is one token, including the leading space shown. **At this point, we have a probability distribution; no output token has been selected.**

### 2.2 Greedy decoding: choose the highest probability

Greedy decoding selects the most probable candidate at each step. See [Hugging Face: Greedy search](https://huggingface.co/docs/transformers/generation_strategies#greedy-search).

In our example, ` start` has the highest probability, producing:

> The class was about to start

### 2.3 Sampling: draw according to the probabilities

Sampling draws from the probability distribution, so it does not always choose the most probable token. See [Hugging Face: Sampling](https://huggingface.co/docs/transformers/generation_strategies#sampling).

For a uniformly drawn random number $r$ between 0 and 1:

| Range of $r$ | Selected token |
| --- | --- |
| $0 \le r < 0.50$ | ` start` |
| $0.50 \le r < 0.80$ | ` begin` |
| $0.80 \le r < 0.95$ | ` end` |
| $0.95 \le r < 1$ | Other candidates, each with its own interval |

If $r=0.72$, select ` begin`:

> The class was about to begin

Thus, even with identical predicted probabilities, sampling can produce different results.

### 2.4 Top-k, top-p, and temperature

These settings adjust the candidate set or the sampling weights. For parameter definitions, see [Hugging Face: GenerationConfig](https://huggingface.co/docs/transformers/main_classes/text_generation#transformers.GenerationConfig) and [Holtzman et al., sections 3.1–3.3](https://arxiv.org/html/1904.09751v2).

The lecture lists top-p and top-k on [PDF page 18](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=18), illustrates temperature's effect on the distribution on [page 20](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=20), and discusses sampling and diversity on [page 22](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=22). The precise definitions below follow the documentation and paper; page 20's simplified wording is not used as the temperature formula.

| Setting | Effect | Example |
| --- | --- | --- |
| Top-k | Keep only the $k$ most probable candidates | With $k=2$, keep start and begin |
| Top-p | Keep candidates in descending probability order until their cumulative probability reaches the threshold | With $p=0.9$, keep the first three, which total 95% |
| Temperature | Adjust how concentrated the distribution is | Lower positive temperatures sharpen it; higher temperatures flatten it |

After removing candidates, renormalize the probabilities of those retained. For example, with top-k set to 2:

$$
P(\text{start})=\frac{0.5}{0.5+0.3}=0.625
$$

$$
P(\text{begin})=\frac{0.3}{0.5+0.3}=0.375
$$

#### Temperature example: adjust logits, then compute probabilities

Temperature does not directly modify model weights. During generation, divide each candidate's logit by the same positive temperature $T$, then apply softmax:

$$
p_i(T)=\frac{e^{z_i/T}}{\sum_j e^{z_j/T}}\qquad(T>0)
$$

Here $z_i$ is the original score, and $p_i(T)$ is the adjusted sampling probability. The steps are: original logits → divide by temperature → softmax → sample. See [Hugging Face: TemperatureLogitsWarper](https://huggingface.co/docs/transformers/internal/generation_utils#transformers.TemperatureLogitsWarper).

This is a separate teaching example, not the earlier 50%, 30%, 15% distribution. Suppose there are only three candidates—start, begin, and end—with logits $[2,1,0]$. Applying the formula and rounding gives:

| Temperature $T$ | Logits divided by temperature | Probability of start | Probability of begin | Probability of end |
| --- | --- | --- | --- | --- |
| $0.5$ | $[4,2,0]$ | 86.7% | 11.7% | 1.6% |
| $1$ | $[2,1,0]$ | 66.5% | 24.5% | 9.0% |
| $2$ | $[1,0.5,0]$ | 50.6% | 30.7% | 18.6% |

For example, at $T=0.5$:

$$
P(\text{start})=\frac{e^{2/0.5}}{e^{2/0.5}+e^{1/0.5}+e^{0/0.5}}=\frac{e^4}{e^4+e^2+1}\approx0.867
$$

- **Low temperature, $0<T<1$:** Amplify logit differences, giving the leading candidates a larger advantage and concentrating the distribution.
- **$T=1$:** Leave the original logits and their softmax distribution unchanged.
- **High temperature, $T>1$:** Reduce logit differences, giving trailing candidates more probability and flattening the distribution. A finite temperature does not necessarily make it uniform.

**Temperature changes the size of the leader's advantage; it does not change which candidate ranks first.**

> Greedy decoding picks the winner; sampling draws a lottery ticket. Top-k and top-p set the entry rules; temperature adjusts the lottery weights.

### 2.5 Append to the context and predict again

Suppose we selected ` begin`. The next round uses:

> The class was about to begin

It predicts the next token again. If the selected token is a period, we obtain:

> The class was about to begin.

The generation loop is:

```text
Current context
    ↓
Model computes logits
    ↓
Convert to a probability distribution
    ↓
Select the next token
    ↓
Append the token to the context
    ↓
Continue predicting
```

Generation stops at an end token, a stopping condition, or a length limit. See [Hugging Face: GenerationConfig](https://huggingface.co/docs/transformers/main_classes/text_generation#transformers.GenerationConfig).

**During inference, the context changes, but ordinary generation does not update model parameters.**

## 3. Training: where do those probabilities come from?

The next question is:

> Why does the model assign a higher probability to start?

Training does not directly set a probability to a specified number. Instead:

1. Compute predictions using the current parameters.
2. Calculate a loss using the target from the data.
3. Use backpropagation to compute gradients.
4. Update the parameters using those gradients.

The probabilities change when we recompute them with the updated parameters. The small model below lets us work through this by hand.

### 3.1 How do we turn source text into training examples?

Use the same sentence, assuming each word is one token:

```text
Source text: The class was about to start

Input position   1       2       3       4       5
Input token      The     class   was     about   to
Target token     class   was     about   to      start
```

At each position, the task is to predict the following token:

| Prefix available to the model at that position | Target token |
| --- | --- |
| The | class |
| The class | was |
| The class was | about |
| The class was about | to |
| The class was about to | start |

### 3.2 If the text is all there, can the model peek ahead?

The key is the **causal mask**. A whole input sequence can be processed together, but self-attention at each position can use only that position and earlier tokens. In this matrix, rows are the positions being processed, and columns are the input positions they may attend to:

```text
           The  class  was  about  to
The         ✓     ×     ×     ×    ×
class       ✓     ✓     ×     ×    ×
was         ✓     ✓     ✓     ×    ×
about       ✓     ✓     ✓     ✓    ×
to          ✓     ✓     ✓     ✓    ✓
```

[Lecture 2, PDF page 87](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=87) discusses looking back at earlier tokens; the attention diagram on [page 124](https://web.stanford.edu/class/cs329z/slides/lecture02.pdf#page=124) shows a triangular restriction. These provide course connections for the causal constraint. The explicit mask and shifted-target explanation above are supplemental explanations, not a reproduction of those slides. See also the main note's [causal-mask explanation](../lectures/02-llms-for-builders.md#what-attention-does).

### 3.3 Training and generation: known prefixes or your own continuation?

**During training**, we use the correct prefixes from the data, often called teacher forcing. Because the inputs at all positions are known, a Transformer can compute predictions for multiple positions in parallel in one forward pass, while still respecting the causal mask. Losses from valid positions can be aggregated before the backward pass and parameter update; we do not have to update after every predicted position.

**During generation**, future content is unknown. We must first select a token, append it to the context, and predict again. Training therefore usually uses prefixes from the data, whereas generation encounters its own earlier outputs. See [Hugging Face: Generation strategies](https://huggingface.co/docs/transformers/generation_strategies).

Next, reduce the candidates to start and end, and calculate a parameter update by hand.

### 3.4 Define the input, target, and model

Our example is:

- Input: `The class was about to`
- Next token: ` start`

For simplicity, assume only two candidates, start and end. Represent the target as a one-hot vector:

| Candidate | Target value $y_i$ |
| --- | --- |
| start | 1 |
| end | 0 |

Suppose the context has already been converted into a fixed feature $x=2$, followed by this small network:

$$
a=wx
$$

$$
h=\operatorname{ReLU}(a)
$$

$$
z_{\text{start}}=uh,\qquad z_{\text{end}}=0
$$

Here:

- $w$ and $u$ are trainable weights.
- $a$ is the weighted input.
- $h$ is an intermediate feature.
- $z$ denotes the output scores.
- $\operatorname{ReLU}(a)=\max(0,a)$.

Initialize:

$$
w=0.5,\qquad u=0
$$

Here $x$ is a simplified context feature, not a token ID. The score for end is deliberately fixed at 0. This small network illustrates training mechanics; it is not a Transformer implementation.

## 4. Forward: compute the current prediction

First compute the intermediate feature:

$$
a=0.5\times2=1
$$

$$
h=\operatorname{ReLU}(1)=1
$$

Then compute the logits:

$$
z_{\text{start}}=0\times1=0
$$

$$
z_{\text{end}}=0
$$

Applying softmax:

$$
p_{\text{start}}=\frac{e^0}{e^0+e^0}=0.5
$$

Both candidates therefore have probability 50%. **Training does not need to sample a token first; this probability distribution is enough to calculate the loss.**

## 5. Loss: evaluate the prediction against the target

Use cross-entropy:

$$
L=-\sum_i y_i\ln p_i
$$

Because the target is start:

$$
L=-[1\times\ln0.5+0\times\ln0.5]
$$

$$
L=-\ln0.5\approx0.6931
$$

The one-hot target acts like a switch, retaining only the target token's negative log-probability. For this example, a higher probability for start means a lower loss; a lower probability means a higher loss.

## 6. Backward: determine how to adjust the weights

The loss measures how poor the current prediction is. A gradient answers:

> If a parameter changes slightly, in which direction does the loss change?

First distinguish three terms:

- **Derivative:** The rate at which a function changes as a single input variable changes.
- **Partial derivative:** The effect of changing one variable while holding the others fixed.
- **Gradient:** A vector of partial derivatives.

Backpropagation follows the computation paths backward and uses the chain rule to calculate these gradients. See [Karpathy, building micrograd, 38:40](https://www.youtube.com/watch?v=VMj-3S1tku0&t=2320s).

### 6.1 Start with the gradient of loss with respect to the logit

For brevity, write:

$$
z=z_{\text{start}},\qquad p=p_{\text{start}}
$$

Because the score for end is fixed at 0:

$$
p=\frac{e^z}{e^z+1},\qquad L=-\ln p
$$

First, differentiate the loss with respect to the probability:

$$
\frac{\partial L}{\partial p}=-\frac{1}{p}=-2
$$

Second, differentiate the probability with respect to the score. Apply the quotient rule to $p=\frac{e^z}{e^z+1}$: derivative of numerator × denominator, minus numerator × derivative of denominator, all divided by the squared denominator:

$$
\frac{\partial p}{\partial z}
=\frac{e^z(e^z+1)-e^z e^z}{(e^z+1)^2}
=\frac{e^z}{(e^z+1)^2}
$$

Since $p=\frac{e^z}{e^z+1}$ and $1-p=\frac{1}{e^z+1}$, rewrite this as:

$$
\frac{\partial p}{\partial z}
=\frac{e^z}{e^z+1}\cdot\frac{1}{e^z+1}
=p(1-p)
$$

In this round, $p=0.5$, so:

$$
\frac{\partial p}{\partial z}=0.5(1-0.5)=0.25
$$

Multiply using the chain rule:

$$
\frac{\partial L}{\partial z}=\frac{\partial L}{\partial p}\frac{\partial p}{\partial z}=(-2)\times0.25=-0.5
$$

The negative sign means that, locally, increasing the score for start decreases the loss.

### 6.2 Propagate the gradient back to $u$ and $h$

Because $z=uh$:

$$
\frac{\partial L}{\partial u}=\frac{\partial L}{\partial z}\frac{\partial z}{\partial u}=(-0.5)\times h=-0.5
$$

And:

$$
\frac{\partial L}{\partial h}=\frac{\partial L}{\partial z}\frac{\partial z}{\partial h}=(-0.5)\times u=0
$$

Notice that $h$ has value 1 but gradient 0. Because $u=0$, a change to $h$ is still multiplied by 0 and cannot affect the output score.

### 6.3 Pass through ReLU and back to $w$

Because $a=wx=1>0$, ReLU's derivative here is 1.

Also:

$$
\frac{\partial a}{\partial w}=x=2
$$

Therefore:

$$
\frac{\partial L}{\partial w}=\frac{\partial L}{\partial h}\frac{\partial h}{\partial a}\frac{\partial a}{\partial w}=0\times1\times2=0
$$

**In this round, $w$ has zero gradient because $u=0$, not because ReLU blocks the gradient.**

### 6.4 What is the chain rule doing?

The full path is:

```text
Forward:  w → a → h → z → p → L
Backward: L → p → z → h → a → w
```

To calculate the gradient for $w$, multiply the local derivatives along the path:

$$
\frac{\partial L}{\partial w}=\frac{\partial L}{\partial p}\frac{\partial p}{\partial z}\frac{\partial z}{\partial h}\frac{\partial h}{\partial a}\frac{\partial a}{\partial w}
$$

$$
=(-2)\times0.25\times0\times1\times2=0
$$

> Walk backward, multiplying by each local derivative. If one variable affects the loss through multiple paths, add the contributions from those paths.

## 7. Update: actually change the weights

Only after computing the gradients do we update the parameters. Here we use basic gradient descent:

$$
\theta'=\theta-\eta\frac{\partial L}{\partial\theta}
$$

The learning rate $\eta$ controls the update size. Set $\eta=0.5$:

$$
u'=0-0.5(-0.5)=0.25
$$

$$
w'=0.5-0.5(0)=0.5
$$

Only $u$ changes in this round. **Calculate all gradients for a round using the parameters before the update. Do not update one parameter and then use its new value to calculate the remaining gradients.**

## 8. Forward again: check whether the prediction improved

Recompute with the updated parameters:

$$
h'=\operatorname{ReLU}(0.5\times2)=1
$$

$$
z'_{\text{start}}=0.25\times1=0.25
$$

The new probability is:

$$
p'_{\text{start}}=\frac{e^{0.25}}{e^{0.25}+e^0}\approx0.5622
$$

The new loss is:

$$
L'=-\ln p'_{\text{start}}\approx0.5759
$$

| Quantity | Before update | After update |
| --- | --- | --- |
| $u$ | 0 | 0.25 |
| $w$ | 0.5 | 0.5 |
| Logit for start | 0 | 0.25 |
| Probability of start | 50% | About 56.22% |
| Loss | About 0.6931 | About 0.5759 |

The model's prediction on this example improved. In the next round, $u$ is no longer 0, so a gradient may reach $w$ as well.

### 8.1 A second training round: the earlier weight starts learning too

Use the same example, model, and learning rate $\eta=0.5$. Everything below is a hand calculation for this teaching model, not experimental data from the course. Subscripts count updates: initially $u_0=0$ and $w_0=0.5$; after the first update, $u_1=0.25$ and $w_1=0.5$. Keep extra precision during calculation and round only for display.

#### Step 1. Forward: start with the weights from the first update

The previous section's new forward pass is also the forward pass needed to compute gradients for the second round:

$$
a_1=w_1x=0.5\times2=1,\qquad h_1=\operatorname{ReLU}(a_1)=1
$$

$$
z_1=u_1h_1=0.25,\qquad p_1=\frac{e^{0.25}}{e^{0.25}+1}\approx0.5621765
$$

$$
L_1=-\ln p_1\approx0.5759394
$$

#### Step 2. Backward: this time, the gradient passes through a nonzero u

Apply the same chain rule, with start still the target:

$$
\frac{\partial L_1}{\partial z_1}=\left(-\frac{1}{p_1}\right)p_1(1-p_1)=p_1-1\approx-0.4378235
$$

Propagate to the output weight:

$$
\frac{\partial L_1}{\partial u_1}=(p_1-1)h_1\approx-0.4378235
$$

Propagate to the intermediate feature:

$$
\frac{\partial L_1}{\partial h_1}=(p_1-1)u_1\approx-0.1094559
$$

Because $a_1>0$, ReLU's local derivative is still 1:

$$
\frac{\partial L_1}{\partial w_1}=\frac{\partial L_1}{\partial h_1}\times1\times x\approx-0.1094559\times2\approx-0.2189117
$$

**This time, $w$ has a nonzero gradient.** In the first round, $u_0=0$ made the gradient to the earlier part of the network zero. In the second round, $u_1=0.25$ allows the loss's dependence on the intermediate feature to propagate back to the earlier weight.

#### Step 3. Update: calculate gradients with the same old weights, then update both

$$
u_2=u_1-\eta\frac{\partial L_1}{\partial u_1}\approx0.25-0.5(-0.4378235)\approx0.4689117
$$

$$
w_2=w_1-\eta\frac{\partial L_1}{\partial w_1}\approx0.5-0.5(-0.2189117)\approx0.6094559
$$

Do not update $u$ first and then use $u_2$ to calculate this round's gradient for $w$. Both updates must use gradients calculated before either parameter changes.

#### Step 4. Forward again: verify the second round's result

$$
h_2=\operatorname{ReLU}(w_2x)\approx1.2189117
$$

$$
z_2=u_2h_2\approx0.5715620
$$

$$
p_2=\frac{e^{z_2}}{e^{z_2}+1}\approx0.6391,\qquad L_2=-\ln p_2\approx0.4477
$$

| Quantity | Initial | After first update | After second update |
| --- | --- | --- | --- |
| Weight $u$ | 0 | 0.25 | About 0.4689 |
| Weight $w$ | 0.5 | 0.5 | About 0.6095 |
| Intermediate feature $h$ | 1 | 1 | About 1.2189 |
| Logit for start | 0 | 0.25 | About 0.5716 |
| Probability of start | 50% | About 56.22% | About 63.91% |
| Loss | About 0.6931 | About 0.5759 | About 0.4477 |

**In the second round, both the output weight $u$ and the weight $w$ that produces the intermediate feature change.** This illustrates how backpropagation lets parameters in earlier layers learn, provided the local derivatives along the computation path allow a gradient through. Both rounds still use just one example. A lower loss on this example does not establish generalization to other sentences, and gradient descent does not guarantee a loss decrease on every step.

## 9. Summary

Inference:

```text
Context → Forward → Probabilities → Select token → Append to context
```

The training procedure illustrated here:

```text
Context + target token → Forward → Loss → Backward → Update model parameters
```

> Inference uses parameters to make predictions; training uses targets to adjust parameters.

The model does not simply store a fixed table of next-word probabilities. In this example, the quantities we actually modify are weights. Logits and probabilities are results recomputed using the new weights.
