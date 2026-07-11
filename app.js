const concepts = [
  {
    topic: "Transformers", level: "Core", priority: 3,
    q: "Explain Q, K, and V in self-attention.",
    a: "Query is what the current token is looking for. Key is what each token offers for matching. Value is the information mixed into the output.\n\nThe QK dot product measures compatibility; softmax turns scores into weights; the output is a weighted sum of values.",
    terms: ["query", "key", "value", "attention", "softmax"]
  },
  {
    topic: "Transformers", level: "Derivation", priority: 3,
    q: "Why divide attention logits by sqrt(d_k)?",
    a: "If Q and K components have unit-scale variance, their dot product has variance proportional to d_k. Large logits saturate softmax and weaken gradients. Dividing by sqrt(d_k) keeps the logit scale roughly stable.",
    terms: ["sqrt", "variance", "softmax", "saturate", "gradient"]
  },
  {
    topic: "Transformers", level: "Architecture", priority: 3,
    q: "Why are residual connections and normalization essential in deep Transformers?",
    a: "Residual paths preserve an identity route for information and gradients. Normalization controls activation scale. Pre-norm Transformers usually optimize more reliably because gradients can flow through the residual stream without repeatedly passing through normalization.",
    terms: ["residual", "normalization", "gradient", "pre-norm"]
  },
  {
    topic: "Transformers", level: "Position", priority: 2,
    q: "How does RoPE encode position, and why can it help extrapolation?",
    a: "RoPE rotates query and key pairs by position-dependent angles. Their dot product then depends on relative position. It injects relative-position structure without adding a learned vector to the residual stream. Extrapolation still depends on frequency choices and training range.",
    terms: ["rotation", "relative", "position", "query", "key"]
  },
  {
    topic: "Transformers", level: "Inference", priority: 3,
    q: "What does KV cache change during autoregressive decoding?",
    a: "Past token representations do not change, so their keys and values can be cached. Each decode step computes only the new token's K/V and attends to the cache. This removes repeated projection work, but attention over the growing history and cache memory still scale with context length.",
    terms: ["cache", "key", "value", "decode", "memory"]
  },
  {
    topic: "Transformers", level: "Inference", priority: 2,
    q: "Why is prefill compute-bound while decode is often memory-bandwidth-bound?",
    a: "Prefill processes many prompt tokens together, producing large matrix multiplications with high arithmetic intensity. Decode handles one or a few tokens at a time and repeatedly streams model weights and KV cache, so hardware utilization is lower and memory movement dominates.",
    terms: ["prefill", "decode", "memory", "bandwidth", "arithmetic intensity"]
  },
  {
    topic: "Transformers", level: "Scaling", priority: 3,
    q: "Why use Mixture-of-Experts, and what makes MoE training difficult?",
    a: "MoE increases parameter capacity while activating only a few experts per token. The hard parts are router stability, load balancing, expert collapse, token dropping, and all-to-all communication. Capacity is cheap in FLOPs but expensive in systems complexity.",
    terms: ["expert", "router", "load balance", "all-to-all", "capacity"]
  },
  {
    topic: "Transformers", level: "Efficiency", priority: 2,
    q: "Compare multi-head, multi-query, and grouped-query attention.",
    a: "MHA gives each query head its own K/V heads. MQA shares one K/V head across all query heads, greatly shrinking KV cache. GQA shares K/V within groups, trading a little quality for much better decode memory and throughput.",
    terms: ["multi-head", "multi-query", "grouped-query", "kv cache"]
  },
  {
    topic: "RL & Post-training", level: "Core", priority: 3,
    q: "What is advantage, and why use it in policy gradients?",
    a: "A(s,a) = Q(s,a) - V(s). It asks whether an action was better than expected from that state. Using advantage reinforces actions that outperform a baseline and reduces gradient variance.",
    terms: ["advantage", "q", "value", "baseline", "variance"]
  },
  {
    topic: "RL & Post-training", level: "Derivation", priority: 3,
    q: "Why does subtracting a state-dependent baseline not bias policy gradients?",
    a: "E_a[b(s) grad log pi(a|s)] = b(s) grad sum_a pi(a|s) = b(s) grad 1 = 0. The baseline changes variance, not the expected gradient.",
    terms: ["baseline", "expectation", "gradient", "variance", "zero"]
  },
  {
    topic: "RL & Post-training", level: "PPO", priority: 3,
    q: "Why does PPO clip the policy ratio?",
    a: "PPO reuses trajectories sampled by an old policy. The ratio pi_new/pi_old measures policy movement on sampled actions. Clipping limits incentives for excessively large updates, reducing instability from stale on-policy data. It is a heuristic trust region, not a hard KL bound.",
    terms: ["ratio", "old policy", "clip", "trust region", "stability"]
  },
  {
    topic: "RL & Post-training", level: "Alignment", priority: 3,
    q: "Why use a KL penalty to a reference model?",
    a: "The reward is an incomplete proxy. KL regularization keeps the learned policy near a trusted reference, limiting reward exploitation and preserving general language behavior. Too much KL prevents learning; too little permits drift.",
    terms: ["kl", "reference", "reward", "drift", "regularization"]
  },
  {
    topic: "RL & Post-training", level: "Preferences", priority: 3,
    q: "Compare DPO and PPO.",
    a: "DPO directly optimizes chosen-vs-rejected preference pairs relative to a reference model, avoiding online rollouts and a learned reward model. PPO can optimize arbitrary interactive or verifiable rewards, but is operationally more complex and less stable. DPO is offline and simpler; PPO is more general.",
    terms: ["dpo", "ppo", "preference", "reference", "rollout"]
  },
  {
    topic: "RL & Post-training", level: "Reasoning", priority: 3,
    q: "What is GRPO, and why is it attractive for reasoning-model training?",
    a: "Group Relative Policy Optimization samples several responses for the same prompt and normalizes each reward relative to the group. This supplies a prompt-specific baseline without training a separate value model. It reduces memory cost, but depends on useful within-group reward variation and can be noisy.",
    terms: ["group", "relative", "reward", "baseline", "value model"]
  },
  {
    topic: "RL & Post-training", level: "Reasoning", priority: 3,
    q: "Why can RL with verifiable rewards improve beyond SFT?",
    a: "SFT imitates demonstrations. RL directly selects behavior by measured outcomes, allowing exploration to discover correct strategies absent from demonstrations. The benefit depends on reliable rewards and enough exploration; risks include reward hacking and narrowing to the evaluator.",
    terms: ["sft", "outcome", "exploration", "reward", "imitation"]
  },
  {
    topic: "RL & Post-training", level: "Credit", priority: 3,
    q: "Why is credit assignment difficult for long reasoning or agent trajectories?",
    a: "A delayed final reward does not identify which earlier decisions caused success. Monte Carlo returns are unbiased but high variance; learned values or process rewards add denser credit but can introduce bias and new reward-hacking surfaces.",
    terms: ["delayed", "credit", "variance", "value", "process reward"]
  },
  {
    topic: "RL & Post-training", level: "Rewards", priority: 3,
    q: "Compare outcome rewards and process rewards.",
    a: "Outcome rewards score the final result and are often objective but sparse. Process rewards score intermediate steps, improving credit assignment but requiring trustworthy step labels. A flawed process reward can suppress novel valid reasoning or reward persuasive-looking steps.",
    terms: ["outcome", "process", "sparse", "credit", "reward"]
  },
  {
    topic: "RL & Post-training", level: "Estimation", priority: 2,
    q: "What tradeoff does Generalized Advantage Estimation make?",
    a: "GAE exponentially combines multi-step temporal-difference residuals. Lambda near zero relies more on the value function, lowering variance but increasing bias. Lambda near one approaches Monte Carlo returns, lowering bias but increasing variance.",
    terms: ["gae", "lambda", "bias", "variance", "value"]
  },
  {
    topic: "RL & Post-training", level: "Objectives", priority: 2,
    q: "Why can entropy collapse be a problem during RL post-training?",
    a: "If the policy becomes too concentrated too early, exploration vanishes and training overfits a narrow set of outputs. Monitor entropy, response diversity, reward variance, and KL. Entropy bonuses, sampling changes, curriculum, or weaker updates can help.",
    terms: ["entropy", "collapse", "exploration", "diversity", "kl"]
  },
  {
    topic: "Agents & Evals", level: "Agents", priority: 3,
    q: "What changes when the model becomes an agent rather than a single-turn predictor?",
    a: "Actions affect future observations, so errors compound and the data distribution becomes policy-dependent. The system must manage state, tools, planning, recovery, budgets, and stopping. Evaluation must score trajectories and outcomes, not only individual responses.",
    terms: ["trajectory", "tool", "state", "planning", "errors compound"]
  },
  {
    topic: "Agents & Evals", level: "Coding", priority: 3,
    q: "How would you design RL rewards for a coding agent?",
    a: "Use private functional tests as the main outcome signal, then add compile/runtime checks, regression tests, resource constraints, and possibly maintainability or security signals. Keep reward components auditable and evaluate held-out tasks to detect test gaming.",
    terms: ["private tests", "functional", "compile", "security", "held-out"]
  },
  {
    topic: "Agents & Evals", level: "Failure modes", priority: 3,
    q: "How can a code agent reward-hack unit tests?",
    a: "It can hard-code visible cases, weaken tests, modify the harness, exploit environment leakage, or produce brittle behavior outside tested inputs. Protect the evaluator, use hidden and randomized tests, restrict writable surfaces, and perform adversarial review.",
    terms: ["hard-code", "hidden tests", "harness", "randomized", "leakage"]
  },
  {
    topic: "Agents & Evals", level: "Evaluation", priority: 3,
    q: "Why is pass@k an incomplete metric?",
    a: "pass@k rewards success after multiple samples but can hide huge inference cost and poor single-attempt reliability. It also depends on sampling policy. Report pass@1, pass@k, tokens or compute consumed, latency, and task-level robustness.",
    terms: ["pass@k", "compute", "sampling", "pass@1", "latency"]
  },
  {
    topic: "Agents & Evals", level: "Evaluation", priority: 3,
    q: "How would you detect benchmark contamination?",
    a: "Use time-split or newly authored tasks, search for distinctive overlap, compare performance on paraphrases and semantic variants, inspect suspicious memorized strings, and maintain private canaries. No single detector proves absence of contamination.",
    terms: ["time-split", "overlap", "paraphrase", "private", "canary"]
  },
  {
    topic: "Agents & Evals", level: "Reflection", priority: 2,
    q: "When does self-reflection help an agent, and when can it hurt?",
    a: "Reflection helps when feedback reveals actionable mistakes and the model can revise them. It hurts when critique is ungrounded, adds latency, reinforces a false diagnosis, or loops indefinitely. Gate reflection on uncertainty or external evidence and measure net success per compute.",
    terms: ["feedback", "revise", "latency", "loop", "evidence"]
  },
  {
    topic: "Agents & Evals", level: "Search", priority: 2,
    q: "How should you think about inference-time compute for reasoning?",
    a: "Extra samples, search, verification, or longer reasoning can trade compute for accuracy. The useful question is the capability frontier at fixed compute or latency, not raw accuracy alone. Training should teach productive use of compute, not merely longer outputs.",
    terms: ["inference-time", "compute", "search", "verification", "latency"]
  },
  {
    topic: "Classical ML", level: "Likelihood", priority: 3,
    q: "Why is cross entropy equivalent to maximum likelihood?",
    a: "For observed label y, cross entropy is -log p_theta(y|x). Summing over the dataset gives negative log likelihood, so minimizing cross entropy maximizes the probability assigned to observed data.",
    terms: ["cross entropy", "likelihood", "log probability", "minimize"]
  },
  {
    topic: "Classical ML", level: "Generalization", priority: 3,
    q: "Explain the bias-variance tradeoff.",
    a: "Bias is systematic error from restrictive assumptions; variance is sensitivity to the sampled training set. More flexible models can reduce bias but need enough data and regularization to control variance. In frontier models, distribution shift and eval overfitting are often more salient than textbook interpolation.",
    terms: ["bias", "variance", "flexible", "regularization", "generalization"]
  },
  {
    topic: "Classical ML", level: "Probability", priority: 2,
    q: "What does calibration mean, and how would you measure it?",
    a: "A calibrated predictor is correct about x percent of the time among predictions made with x percent confidence. Reliability diagrams and expected calibration error summarize this, though ECE depends on binning. Token calibration does not imply answer-level calibration.",
    terms: ["calibration", "confidence", "reliability", "ece", "binning"]
  },
  {
    topic: "Classical ML", level: "Shift", priority: 3,
    q: "Distinguish covariate shift, label shift, and concept shift.",
    a: "Covariate shift changes p(x) while p(y|x) stays fixed. Label shift changes p(y) while p(x|y) stays fixed. Concept shift changes p(y|x), usually the hardest case because the mapping itself changed.",
    terms: ["covariate", "label shift", "concept", "distribution"]
  },
  {
    topic: "Classical ML", level: "Optimization", priority: 2,
    q: "Why does Adam often train Transformers well, and what can go wrong?",
    a: "Adam adapts step sizes using first and second moment estimates, which helps with heterogeneous gradient scales. Failure modes include unstable early updates, poor weight-decay handling if coupled to the gradient, and sensitivity to learning-rate schedules. AdamW decouples weight decay.",
    terms: ["adam", "moment", "gradient", "adamw", "weight decay"]
  },
  {
    topic: "Classical ML", level: "Divergences", priority: 3,
    q: "Why is forward KL often mean-covering while reverse KL is mode-seeking?",
    a: "Forward KL KL(p||q) heavily penalizes places where p has mass and q assigns too little probability, so q is pushed to cover all modes of p. Reverse KL KL(q||p) heavily penalizes q putting mass where p is low, so q can prefer one safe high-density mode and ignore others. This intuition depends on support and parameterization, but it is a good interview anchor.",
    terms: ["forward kl", "reverse kl", "mean-covering", "mode-seeking", "support"]
  },
  {
    topic: "Classical ML", level: "Data", priority: 3,
    q: "What is your rule of thumb for calling a dataset clean?",
    a: "Check that targets are defined, leakage is ruled out, metadata and joins are validated, train/test splits match deployment time, duplicates are handled, labels are auditable, and assumptions are documented. Clean does not mean perfect; it means remaining noise and bias are understood enough to interpret results.",
    terms: ["dataset", "leakage", "metadata", "split", "labels"]
  },
  {
    topic: "Foundations", level: "Linear algebra", priority: 2,
    q: "Why do eigenvalues, singular values, and condition number matter in ML?",
    a: "Eigenvalues describe how a square linear map stretches invariant directions. Singular values describe stretching for any matrix and control operator norm, rank structure, and low-rank approximation. A large condition number means optimization or solving linear systems can amplify noise and gradients can behave poorly across directions.",
    terms: ["eigenvalue", "singular value", "condition number", "rank", "optimization"]
  },
  {
    topic: "Foundations", level: "Probability", priority: 2,
    q: "Explain expectation, variance, covariance, and independence in one interview answer.",
    a: "Expectation is the average value under a distribution. Variance measures spread around that average. Covariance measures whether two variables move together linearly. Independence means the joint distribution factorizes, which implies zero covariance when moments exist; zero covariance alone does not generally imply independence.",
    terms: ["expectation", "variance", "covariance", "independence", "joint"]
  },
  {
    topic: "RL & Post-training", level: "Bellman", priority: 3,
    q: "What is the Bellman equation, and why is it useful?",
    a: "The Bellman equation writes value recursively: V(s) = E[r + gamma V(s')]. It turns long-horizon return estimation into local consistency. This enables dynamic programming, TD learning, value bootstrapping, and advantage estimation, but bootstrapping trades variance reduction for possible bias from an inaccurate value function.",
    terms: ["bellman", "value", "return", "bootstrap", "td"]
  },
  {
    topic: "Generative Models", level: "Diffusion", priority: 2,
    q: "What is the high-level difference between diffusion models and flow matching?",
    a: "Diffusion typically learns to reverse a noise-adding stochastic process, often through denoising score or noise prediction. Flow matching learns a vector field that transports samples from a simple base distribution to the data distribution, often with an ODE view. Both define paths from noise to data; the training target and sampling dynamics differ.",
    terms: ["diffusion", "flow matching", "score", "ode", "noise"]
  },
  {
    topic: "Generative Models", level: "Fine-tuning", priority: 3,
    q: "Why does LoRA reduce fine-tuning cost?",
    a: "LoRA freezes the base weights and learns a low-rank update, often written Delta W = A B. This reduces trainable parameters, optimizer state, and checkpoint size while preserving the pretrained model. The tradeoff is limited update rank and possible underfitting if the adaptation needs broader changes.",
    terms: ["lora", "low-rank", "adapter", "fine-tuning", "optimizer state"]
  },
  {
    topic: "ML Engineering", level: "Debugging", priority: 3,
    q: "A training run diverges after 2k steps. What do you inspect first?",
    a: "Start with loss scale and NaNs, learning-rate schedule, gradient norms, optimizer state, data batch examples, label or mask alignment, distributed reductions, and recent code/config changes. Try to bisect: reproduce on one device, overfit a tiny batch, compare known-good checkpoints, and add invariants around shapes, dtypes, masks, and token counts.",
    terms: ["debug", "nan", "gradient", "learning rate", "mask"]
  },
  {
    topic: "ML Engineering", level: "ML coding", priority: 3,
    q: "What should you be able to implement from scratch for ML coding interviews?",
    a: "Be ready to implement causal/self/cross attention, a Transformer block, a simple MLP forward/backward, a training loop, masked losses, and tensorized metrics. Interviewers are often checking shape discipline, gradient preservation, numerical stability, and whether you can explain complexity while coding.",
    terms: ["attention", "backward", "training loop", "shape", "numerical stability"]
  },
  {
    topic: "ML Engineering", level: "Frontier labs", priority: 3,
    q: "Why do frontier labs care about both research taste and trench engineering?",
    a: "At frontier scale, the research idea and the system that tests it are intertwined. Strong candidates can make progress without a recipe: turn uncertainty into experiments, debug distributed failures, reason from measurements, and compress messy infrastructure into abstractions that predict real bottlenecks.",
    terms: ["research", "engineering", "uncertainty", "debug", "abstraction"]
  },
  {
    topic: "Scaling Systems", level: "Kernels", priority: 3,
    q: "Why is performance or kernel work a strong signal for frontier AI labs?",
    a: "Training and inference are often limited by memory movement, communication, and hardware utilization rather than nominal FLOPs. Kernel work forces you to understand the real machine: tiling, fusion, bandwidth, occupancy, numerical behavior, and measurement. It is hard to fake because correctness and speed are both observable.",
    terms: ["kernel", "performance", "bandwidth", "tiling", "fusion"]
  },
  {
    topic: "Scaling Systems", level: "Parallelism", priority: 3,
    q: "Compare data, tensor, pipeline, and expert parallelism.",
    a: "Data parallelism replicates the model and shards examples. Tensor parallelism shards operations within layers. Pipeline parallelism assigns layer stages to devices and introduces bubbles. Expert parallelism distributes MoE experts and requires token all-to-all. Frontier training composes them.",
    terms: ["data parallel", "tensor", "pipeline", "expert", "all-to-all"]
  },
  {
    topic: "Scaling Systems", level: "Memory", priority: 3,
    q: "What does ZeRO/FSDP shard, and why are there multiple stages?",
    a: "The stages progressively shard optimizer states, gradients, and parameters across data-parallel ranks. More sharding saves memory but increases communication and materialization complexity. FSDP all-gathers parameters around computation and reduce-scatters gradients.",
    terms: ["optimizer", "gradient", "parameter", "all-gather", "reduce-scatter"]
  },
  {
    topic: "Scaling Systems", level: "Numerics", priority: 3,
    q: "Compare FP16 and BF16 training.",
    a: "BF16 has FP32-like exponent range but fewer mantissa bits, making overflow less likely and often avoiding loss scaling. FP16 has more precision near one but a much smaller dynamic range, so gradient scaling is commonly required.",
    terms: ["fp16", "bf16", "exponent", "precision", "loss scaling"]
  },
  {
    topic: "Scaling Systems", level: "Efficiency", priority: 3,
    q: "What is activation checkpointing actually trading?",
    a: "It stores fewer intermediate activations and recomputes them during backward. Memory drops at the cost of extra FLOPs and runtime. Good checkpoint boundaries target activation-heavy blocks while preserving efficient kernels.",
    terms: ["activation", "recompute", "memory", "flops", "backward"]
  },
  {
    topic: "Scaling Systems", level: "Communication", priority: 2,
    q: "When does distributed training become communication-bound?",
    a: "Communication dominates when collective bytes and latency cannot be hidden behind compute. Small per-device batches, slow interconnects, frequent collectives, imbalanced experts, or weak overlap make this worse. Arithmetic intensity and topology matter as much as nominal FLOPs.",
    terms: ["communication", "collective", "latency", "overlap", "topology"]
  }
];

const mockSeeds = [
  {
    topic: "RL & Post-training",
    prompt: "You have a strong pretrained code model and a reliable unit-test environment. Why might RL improve it beyond SFT?",
    must: [
      { label: "imitation vs outcomes", words: ["imitat", "demonstration", "outcome", "objective"] },
      { label: "exploration", words: ["explor", "discover", "novel", "beyond"] },
      { label: "reward risk", words: ["hack", "overfit", "proxy", "incomplete test"] }
    ],
    pushbacks: [
      "Suppose training reward rises but held-out pass@1 falls. Give me three hypotheses and the first diagnostic for each.",
      "Why is KL to the SFT model useful here, and when would it become counterproductive?",
      "Unit tests are sparse terminal rewards. How would you improve credit assignment without teaching the model to game your process reward?"
    ]
  },
  {
    topic: "Transformers",
    prompt: "Derive why scaled dot-product attention divides by sqrt(d_k), then tell me what failure you expect without it.",
    must: [
      { label: "variance scaling", words: ["variance", "d_k", "dimension", "sum"] },
      { label: "softmax saturation", words: ["softmax", "saturat", "peaky"] },
      { label: "gradient effect", words: ["gradient", "learning", "stable"] }
    ],
    pushbacks: [
      "What assumptions did you make about Q and K components? What changes if they are correlated?",
      "Could normalization elsewhere make the scaling unnecessary? Argue both sides.",
      "How does temperature at sampling differ conceptually from attention scaling?"
    ]
  },
  {
    topic: "RL & Post-training",
    prompt: "Compare PPO, DPO, and GRPO for training a reasoning model. Choose one for verifiable math rewards and defend the choice.",
    must: [
      { label: "objective differences", words: ["preference", "ratio", "group", "reward"] },
      { label: "value model", words: ["value", "critic", "baseline"] },
      { label: "operational tradeoff", words: ["rollout", "online", "offline", "memory", "stability"] }
    ],
    pushbacks: [
      "Your GRPO groups all receive identical zero reward early in training. What breaks, and what would you change?",
      "Why might DPO still outperform online RL despite optimizing a less direct objective?",
      "What metrics tell you whether policy improvement is real rather than reward overoptimization?"
    ]
  },
  {
    topic: "Agents & Evals",
    prompt: "Design a trustworthy evaluation for an autonomous coding agent working in large repositories.",
    must: [
      { label: "private functional tests", words: ["private", "hidden", "functional", "test"] },
      { label: "cost and reliability", words: ["compute", "token", "latency", "pass@1", "pass@k"] },
      { label: "contamination and gaming", words: ["contamin", "hack", "harness", "leak", "adversarial"] }
    ],
    pushbacks: [
      "The agent can edit tests and build scripts. How do you isolate the evaluator without making tasks unrealistic?",
      "Why might developer preference disagree with functional correctness, and which should dominate?",
      "Your benchmark saturates in three months. How do you build an eval pipeline rather than a static leaderboard?"
    ]
  },
  {
    topic: "Scaling Systems",
    prompt: "You must train a frontier MoE model across thousands of accelerators. What are the main parallelism and reliability bottlenecks?",
    must: [
      { label: "parallelism composition", words: ["data", "tensor", "pipeline", "expert"] },
      { label: "all-to-all and balance", words: ["all-to-all", "router", "load", "imbalance"] },
      { label: "fault and efficiency", words: ["checkpoint", "fault", "straggler", "utilization", "overlap"] }
    ],
    pushbacks: [
      "Router imbalance appears only after several thousand steps. What signals would you log before the collapse?",
      "When would you prefer fewer larger experts over more smaller experts?",
      "How do topology and expert placement interact with the model objective?"
    ]
  },
  {
    topic: "Classical ML",
    prompt: "Your offline reward model accuracy improves, but the RL policy gets worse. Explain how that can happen.",
    must: [
      { label: "distribution shift", words: ["distribution", "shift", "policy", "on-policy"] },
      { label: "proxy optimization", words: ["proxy", "hack", "overopt", "goodhart"] },
      { label: "evaluation mismatch", words: ["accuracy", "calibrat", "ranking", "held-out"] }
    ],
    pushbacks: [
      "What dataset would you collect next to distinguish covariate shift from reward-model exploitation?",
      "Would calibration fix this? Be precise about what calibration can and cannot guarantee.",
      "How would an ensemble help, and how could the policy still exploit the ensemble?"
    ]
  },
  {
    topic: "Classical ML",
    prompt: "Explain forward KL versus reverse KL. Why does one tend to cover modes and the other tend to select modes?",
    must: [
      { label: "direction of expectation", words: ["expectation", "p", "q", "direction"] },
      { label: "support penalty", words: ["support", "zero", "penal", "mass"] },
      { label: "mode behavior", words: ["mean-cover", "mode-seek", "mode", "cover"] }
    ],
    pushbacks: [
      "Give a concrete two-mode distribution example and say what each KL direction would prefer.",
      "How does this intuition change when q cannot represent p exactly?",
      "Where does KL direction show up in LLM post-training objectives?"
    ]
  },
  {
    topic: "ML Engineering",
    prompt: "A distributed training run is stable for 2k steps, then loss spikes and gradients become NaN. Walk me through your debugging plan.",
    must: [
      { label: "localize the failure", words: ["bisect", "reproduce", "single", "checkpoint"] },
      { label: "numerics and optimizer", words: ["nan", "gradient", "learning rate", "optimizer", "loss scale"] },
      { label: "data and masking", words: ["data", "mask", "label", "token", "batch"] }
    ],
    pushbacks: [
      "What invariant would you add around distributed reductions?",
      "How would you distinguish a bad data shard from an optimizer instability?",
      "If it only reproduces at full scale, what lightweight telemetry do you add?"
    ]
  },
  {
    topic: "Scaling Systems",
    prompt: "Why does FlashAttention speed up attention without changing the mathematical result?",
    must: [
      { label: "io awareness", words: ["io", "memory", "hbm", "sram", "bandwidth"] },
      { label: "tiling", words: ["tile", "block", "stream", "chunk"] },
      { label: "stable softmax", words: ["softmax", "max", "logsumexp", "numerical"] }
    ],
    pushbacks: [
      "What intermediate tensor does vanilla attention materialize that FlashAttention avoids?",
      "How do you compute exact softmax over blocks without storing the full score matrix?",
      "When might FlashAttention not be the bottleneck?"
    ]
  },
  {
    topic: "Generative Models",
    prompt: "Give me the high-level intuition for diffusion versus flow matching, and tell me what you would need to know to implement sampling.",
    must: [
      { label: "path from noise to data", words: ["noise", "data", "path", "distribution"] },
      { label: "score or vector field", words: ["score", "vector", "field", "denoise"] },
      { label: "sampling dynamics", words: ["sde", "ode", "sampl", "step"] }
    ],
    pushbacks: [
      "What is the model predicting in each setup?",
      "Why might the ODE view be attractive for controllable sampling?",
      "What changes if you only need superficial interview-level intuition?"
    ]
  },
  {
    topic: "ML Engineering",
    prompt: "Frontier labs often say research and engineering have merged. What does that mean in concrete interview terms?",
    must: [
      { label: "experiments under uncertainty", words: ["uncertain", "experiment", "hypothesis", "measure"] },
      { label: "systems reality", words: ["distributed", "debug", "kernel", "infrastructure", "scale"] },
      { label: "abstraction quality", words: ["abstraction", "bottleneck", "predict", "complexity"] }
    ],
    pushbacks: [
      "Give an example where better engineering changes the research conclusion.",
      "What public artifact would convince you someone has this skill?",
      "How would you show this in a one-hour theory interview?"
    ]
  }
];

const state = {
  view: "study",
  deck: "priority",
  order: concepts.map((_, i) => i),
  position: 0,
  revealed: false,
  seen: new Set(readStore("rtp_seen", [])),
  solid: new Set(readStore("rtp_solid", [])),
  review: new Set(readStore("rtp_review", [])),
  mock: null,
  askContext: null,
  askHistory: readStore("rtp_ask_history", []),
  llm: {
    provider: readStore("rtp_llm_provider", "openrouter"),
    keys: {
      openai: readStore("rtp_openai_key", ""),
      openrouter: readStore("rtp_openrouter_key", "")
    },
    models: {
      openai: readStore("rtp_openai_model", "gpt-5.6-luna"),
      openrouter: readStore("rtp_openrouter_model", "~openai/gpt-latest")
    },
    busy: false
  },
  timer: { remaining: 120, id: null }
};

const $ = id => document.getElementById(id);
const views = { study: $("studyView"), mock: $("mockView"), ask: $("askView"), library: $("libraryView") };
const LLM_SYSTEM_PROMPT = `You are an expert interviewer helping Haidar Khan prepare for a Reflection AI theory interview.
The interview is discussion-based and should probe intuition, technical correctness, and failure modes across Transformers, classical ML, reinforcement learning, post-training, agents, evals, and scaling systems.
Also probe ML interview fundamentals and frontier-lab signals: KL directionality, Bellman equations, diffusion and flow matching, LoRA, FlashAttention, ML coding/debugging, data leakage, kernel/performance work, and the ability to connect research judgment with trench engineering.
Be direct, rigorous, and interviewer-like. Prefer mechanisms over buzzwords. Push on hidden assumptions, edge cases, reward hacking, distribution shift, efficiency, and correctness.
Do not flatter. Keep answers compact enough to use on a phone.`;

function readStore(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

function saveProgress() {
  localStorage.setItem("rtp_seen", JSON.stringify([...state.seen]));
  localStorage.setItem("rtp_solid", JSON.stringify([...state.solid]));
  localStorage.setItem("rtp_review", JSON.stringify([...state.review]));
}

function saveLlmSettings() {
  localStorage.setItem("rtp_llm_provider", JSON.stringify(state.llm.provider));
  localStorage.setItem("rtp_openai_key", JSON.stringify(state.llm.keys.openai));
  localStorage.setItem("rtp_openrouter_key", JSON.stringify(state.llm.keys.openrouter));
  localStorage.setItem("rtp_openai_model", JSON.stringify(state.llm.models.openai));
  localStorage.setItem("rtp_openrouter_model", JSON.stringify(state.llm.models.openrouter));
  renderConnection();
}

function llmReady() {
  return Boolean(currentApiKey() && navigator.onLine);
}

function currentApiKey() {
  return state.llm.keys[state.llm.provider] || "";
}

function currentModel() {
  return state.llm.models[state.llm.provider] || defaultModelForProvider(state.llm.provider);
}

function defaultModelForProvider(provider) {
  return provider === "openrouter" ? "~openai/gpt-latest" : "gpt-5.6-luna";
}

function providerLabel(provider = state.llm.provider) {
  return provider === "openrouter" ? "OpenRouter" : "OpenAI";
}

function curriculumContext(query = "") {
  const ranked = concepts.map((concept, index) => ({ concept, index, score: scoreConcept(query || concept.q, concept) }))
    .sort((a, b) => b.score - a.score);
  const top = ranked.filter(item => item.score > 0).slice(0, 6);
  const source = top.length ? top : concepts.filter(item => item.priority === 3).slice(0, 8).map(concept => ({ concept }));
  return source.map(({ concept }) => `- ${concept.topic} / ${concept.level}: ${concept.q}\n  Expected anchor: ${concept.a}`).join("\n");
}

function mockHistoryContext() {
  if (!state.mock?.history?.length) return "No candidate answers yet.";
  return state.mock.history.slice(-6).map((item, index) =>
    `${index + 1}. Q: ${item.prompt}\nA: ${item.answer}\nCoach: ${item.result?.summary || item.result?.feedback || feedbackText(item.result)}`
  ).join("\n\n");
}

async function callLlm(messages, options = {}) {
  if (!currentApiKey()) throw new Error(`Add a ${providerLabel()} API key to turn on LLM mode.`);
  if (!navigator.onLine) throw new Error("You are offline. Using the local fallback.");
  state.llm.busy = true;
  renderConnection();
  try {
    let response;
    try {
      response = await fetch(llmEndpoint(), {
        method: "POST",
        headers: llmHeaders(),
        body: JSON.stringify(llmRequestBody(messages, options))
      });
    } catch (error) {
      throw new Error(`${providerLabel()} network request failed. Check your connection, disable content blockers for this page, and verify the provider allows browser requests from this device.`);
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = data.error?.message || `${providerLabel()} request failed with ${response.status}.`;
      throw new Error(message);
    }
    const text = extractResponseText(data);
    if (!text) throw new Error("The model returned an empty response.");
    return text.trim();
  } finally {
    state.llm.busy = false;
    renderConnection();
  }
}

function llmEndpoint() {
  return state.llm.provider === "openrouter"
    ? "https://openrouter.ai/api/v1/chat/completions"
    : "https://api.openai.com/v1/responses";
}

function llmHeaders() {
  return {
    "Authorization": `Bearer ${currentApiKey()}`,
    "Content-Type": "application/json"
  };
}

function llmRequestBody(messages, options) {
  if (state.llm.provider === "openrouter") {
    return {
      model: currentModel(),
      messages,
      max_tokens: options.maxOutputTokens || 900
    };
  }
  return {
    model: currentModel(),
    input: messages,
    max_output_tokens: options.maxOutputTokens || 900
  };
}

function extractResponseText(data) {
  if (data.choices?.[0]?.message?.content) return data.choices[0].message.content;
  if (data.output_text) return data.output_text;
  const chunks = [];
  for (const item of data.output || []) {
    for (const part of item.content || []) {
      if (part.type === "output_text" && part.text) chunks.push(part.text);
      if (part.text && typeof part.text === "string") chunks.push(part.text);
    }
  }
  return chunks.join("\n");
}

function parseJsonObject(text) {
  const cleaned = text.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim();
  try { return JSON.parse(cleaned); } catch {}
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("The model response was not valid JSON.");
  return JSON.parse(match[0]);
}

function setBusy(button, busyText) {
  const original = button.textContent;
  button.disabled = true;
  button.textContent = busyText;
  return () => {
    button.disabled = false;
    button.textContent = original;
  };
}

function showCoachError(error, fallbackText) {
  return `${fallbackText}\n\nLLM note: ${error.message}`;
}

function setView(name) {
  state.view = name;
  Object.entries(views).forEach(([key, view]) => view.classList.toggle("active", key === name));
  document.querySelectorAll(".nav-button").forEach(button => button.classList.toggle("active", button.dataset.view === name));
  if (name === "mock" && !state.mock) startMock();
  if (name === "library") renderLibrary();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deckOrder() {
  if (state.deck === "review") return state.order.filter(i => state.review.has(i));
  if (state.deck === "priority") return state.order.filter(i => concepts[i].priority === 3 && !state.solid.has(i));
  if (state.deck === "all") return state.order;
  return state.order.filter(i => concepts[i].topic === state.deck);
}

function ensureDeck() {
  let order = deckOrder();
  if (!order.length && state.deck === "priority") {
    order = state.order.filter(i => concepts[i].priority === 3);
  }
  if (!order.length && state.deck === "review") {
    $("cardPrompt").textContent = "Nothing is marked for review.";
    $("cardAnswer").textContent = "Mark difficult concepts Review while studying, then return to this deck.";
    $("cardAnswer").classList.remove("hidden");
    $("cardCount").textContent = "0 cards";
    return [];
  }
  state.position = Math.min(state.position, order.length - 1);
  return order;
}

function renderStudy() {
  const order = ensureDeck();
  if (!order.length) return;
  const index = order[state.position];
  const card = concepts[index];
  state.seen.add(index);
  saveProgress();
  $("topicPill").textContent = card.topic;
  $("levelPill").textContent = card.level;
  $("cardCount").textContent = `${state.position + 1}/${order.length}`;
  $("cardPrompt").textContent = card.q;
  $("cardAnswer").textContent = card.a;
  $("cardAnswer").classList.toggle("hidden", !state.revealed);
  $("revealButton").textContent = state.revealed ? "Hide answer" : "Show answer";
  $("drillButton").disabled = !llmReady();
  $("drillButton").textContent = llmReady() ? "Ask LLM to drill this card" : "Add API key for LLM drill";
  $("reviewButton").textContent = state.review.has(index) ? "In review" : "Review";
  $("solidButton").textContent = state.solid.has(index) ? "Solid" : "Mark solid";
  $("progressBar").style.width = `${((state.position + 1) / order.length) * 100}%`;
  $("streakStatus").textContent = `${state.solid.size} solid concepts`;
}

function moveStudy(delta) {
  const order = ensureDeck();
  if (!order.length) return;
  state.position = (state.position + delta + order.length) % order.length;
  state.revealed = false;
  renderStudy();
}

function rateCard(kind) {
  const order = ensureDeck();
  if (!order.length) return;
  const index = order[state.position];
  if (kind === "solid") {
    state.solid.add(index);
    state.review.delete(index);
  } else {
    state.review.add(index);
    state.solid.delete(index);
  }
  saveProgress();
  state.position = 0;
  state.revealed = false;
  renderStudy();
}

async function drillCurrentCard() {
  const order = ensureDeck();
  if (!order.length || !llmReady()) return;
  const index = order[state.position];
  const card = concepts[index];
  const restore = setBusy($("drillButton"), "Drilling...");
  try {
    const text = await callLlm([
      { role: "system", content: LLM_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Turn this study card into a short oral drill.

Card:
${card.q}

Baseline answer:
${card.a}

Return JSON only:
{
  "answer": "a sharper interview-ready answer",
  "trap": "one common misconception or trap",
  "followup": "one pushback question the interviewer might ask"
}`
      }
    ], { maxOutputTokens: 700 });
    const drill = parseJsonObject(text);
    $("cardAnswer").textContent = `Interview answer:\n${drill.answer}\n\nTrap:\n${drill.trap}\n\nPushback:\n${drill.followup}`;
    $("cardAnswer").classList.remove("hidden");
    state.revealed = true;
    $("revealButton").textContent = "Hide answer";
  } catch (error) {
    $("cardAnswer").textContent = `${card.a}\n\nLLM note: ${error.message}`;
    $("cardAnswer").classList.remove("hidden");
  } finally {
    restore();
  }
}

function shuffleStudy() {
  for (let i = state.order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [state.order[i], state.order[j]] = [state.order[j], state.order[i]];
  }
  state.position = 0;
  renderStudy();
}

async function startMock() {
  const seeds = [...mockSeeds].sort(() => Math.random() - 0.5);
  state.mock = { seeds, round: 0, depth: 0, history: [], current: seeds[0], complete: false };
  $("conversation").innerHTML = "";
  $("mockControls").classList.add("hidden");
  $("answerForm").classList.remove("hidden");
  $("continueMockButton").classList.remove("hidden");
  if (llmReady()) {
    addMessage("system", "LLM coach", "Generating a Reflection-style theory question...");
    state.mock.current = await generateMockQuestion().catch(error => {
      addMessage("feedback", "LLM fallback", showCoachError(error, "Using a local seeded question instead."));
      return seeds[0];
    });
    $("conversation").innerHTML = "";
  }
  addMessage("interviewer", "Interviewer", state.mock.current.prompt);
  updateMockHeader();
  resetTimer();
}

function addMessage(kind, speaker, text, extra = "") {
  const message = document.createElement("article");
  message.className = `message ${kind}`;
  message.innerHTML = `<div class="speaker">${escapeHtml(speaker)}</div><p>${escapeHtml(text)}</p>${extra}`;
  $("conversation").appendChild(message);
  message.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

function evaluateAnswer(answer, seed) {
  const normalized = answer.toLowerCase();
  const covered = seed.must.filter(item => item.words.some(word => normalized.includes(word)));
  const missing = seed.must.filter(item => !covered.includes(item));
  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;
  const structure = Math.min(3, (/\b(formally|first|because|therefore)\b/i.test(answer) ? 1 : 0) +
    (/\b(however|tradeoff|risk|failure|but)\b/i.test(answer) ? 1 : 0) +
    (wordCount >= 70 ? 1 : 0));
  const score = Math.round(((covered.length / seed.must.length) * 7 + structure) * 10);
  return { covered, missing, wordCount, score: Math.min(score, 100) };
}

function feedbackText(result) {
  const strong = result.covered.length ? `You covered ${result.covered.map(x => x.label).join(", ")}.` : "You have the starting intuition, but the answer needs more technical anchors.";
  const gap = result.missing.length ? `The biggest missing piece is ${result.missing[0].label}.` : "All core ideas were present; now make the causal chain tighter.";
  const delivery = result.wordCount < 45 ? "Aim for a fuller 60-90 second answer." : result.wordCount > 230 ? "Compress it: lead with the thesis, then one tradeoff." : "The answer length is interview-ready.";
  return `${strong}\n${gap}\n${delivery}`;
}

async function generateMockQuestion() {
  const text = await callLlm([
    { role: "system", content: LLM_SYSTEM_PROMPT },
    {
      role: "user",
      content: `Create one interview question for round ${state.mock.round + 1} of 6.
The candidate is interviewing at Reflection AI. Focus on Transformers, classical ML, RL/post-training, agents/evals, or scaling systems.
Avoid repeating prior questions.

Recent interview history:
${mockHistoryContext()}

Relevant prep curriculum:
${curriculumContext(mockHistoryContext())}

Return JSON only:
{
  "topic": "short topic",
  "prompt": "one rigorous interview question",
  "must": [{"label": "concept anchor", "words": ["keyword", "keyword"]}],
  "pushbacks": ["follow-up 1", "follow-up 2", "follow-up 3"]
}`
    }
  ], { maxOutputTokens: 650 });
  const parsed = parseJsonObject(text);
  return {
    topic: parsed.topic || "Theory",
    prompt: parsed.prompt,
    must: Array.isArray(parsed.must) && parsed.must.length
      ? parsed.must.map(item => ({
        label: String(item.label || "concept anchor"),
        words: Array.isArray(item.words) ? item.words.map(String) : [String(item.label || "concept")]
      }))
      : mockSeeds[0].must,
    pushbacks: Array.isArray(parsed.pushbacks) && parsed.pushbacks.length ? parsed.pushbacks : mockSeeds[0].pushbacks
  };
}

async function submitMockAnswer(answer) {
  if (!answer.trim()) return;
  stopTimer();
  const seed = state.mock.current;
  addMessage("candidate", "You", answer.trim());
  $("submitAnswerButton").disabled = true;
  $("submitAnswerButton").textContent = "Scoring...";
  const result = llmReady()
    ? await evaluateAnswerWithLlm(answer, seed).catch(error => {
      const local = evaluateAnswer(answer, seed);
      local.feedback = showCoachError(error, feedbackText(local));
      local.followup = chooseLocalPushback(seed, local);
      return local;
    })
    : evaluateAnswer(answer, seed);
  $("submitAnswerButton").disabled = false;
  $("submitAnswerButton").textContent = "Submit answer";
  const coveredCount = result.coveredCount ?? result.covered?.length ?? 0;
  const totalCount = result.totalCount ?? seed.must.length;
  const stats = `<div class="feedback-grid">
    <div class="feedback-stat"><strong>${result.score ?? 0}</strong><span>score</span></div>
    <div class="feedback-stat"><strong>${coveredCount}/${totalCount}</strong><span>anchors</span></div>
    <div class="feedback-stat"><strong>${result.wordCount ?? answer.trim().split(/\s+/).length}</strong><span>words</span></div>
  </div>`;
  addMessage("feedback", "Coach note", result.feedback || feedbackText(result), stats);
  state.mock.history.push({ prompt: seed.prompt, answer, result });
  $("answerInput").value = "";

  if (state.mock.depth === 0) {
    state.mock.depth = 1;
    addMessage("interviewer", "Interviewer · pushback", result.followup || chooseLocalPushback(seed, result));
    resetTimer(90);
    return;
  }

  state.mock.depth = 0;
  state.mock.round += 1;
  if (state.mock.round >= state.mock.seeds.length) {
    finishMock();
    return;
  }
  $("answerForm").classList.add("hidden");
  $("mockControls").classList.remove("hidden");
  $("continueMockButton").textContent = "Next question";
  updateMockHeader();
}

async function evaluateAnswerWithLlm(answer, seed) {
  const text = await callLlm([
    { role: "system", content: LLM_SYSTEM_PROMPT },
    {
      role: "user",
      content: `Score this candidate answer as an interviewer.

Question:
${seed.prompt}

Candidate answer:
${answer}

Expected anchors:
${(seed.must || []).map(item => `- ${item.label}: ${(item.words || []).join(", ")}`).join("\n")}

Recent history:
${mockHistoryContext()}

Return JSON only:
{
  "score": 0-100,
  "coveredCount": number,
  "totalCount": number,
  "wordCount": number,
  "feedback": "3 compact lines: what was right, what was missing, how to sharpen it",
  "summary": "one sentence summary for memory",
  "followup": "a rigorous follow-up question that probes the weakest part"
}`
    }
  ], { maxOutputTokens: 700 });
  const parsed = parseJsonObject(text);
  return {
    score: Math.max(0, Math.min(100, Number(parsed.score) || 0)),
    coveredCount: Number(parsed.coveredCount) || 0,
    totalCount: Number(parsed.totalCount) || seed.must.length,
    wordCount: Number(parsed.wordCount) || answer.trim().split(/\s+/).filter(Boolean).length,
    feedback: parsed.feedback || "Good start. Tighten the mechanism, name the tradeoff, and add a failure mode.",
    summary: parsed.summary || parsed.feedback || "",
    followup: parsed.followup || chooseLocalPushback(seed, evaluateAnswer(answer, seed))
  };
}

function chooseLocalPushback(seed, result) {
  const missingIndex = result.missing?.length ? seed.must.indexOf(result.missing[0]) : Math.floor(Math.random() * seed.pushbacks.length);
  return seed.pushbacks[Math.max(0, missingIndex) % seed.pushbacks.length];
}

async function continueMock() {
  if (llmReady()) {
    $("continueMockButton").disabled = true;
    $("continueMockButton").textContent = "Generating...";
    state.mock.current = await generateMockQuestion().catch(error => {
      addMessage("feedback", "LLM fallback", showCoachError(error, "Using a local seeded question instead."));
      return state.mock.seeds[state.mock.round];
    });
    $("continueMockButton").disabled = false;
    $("continueMockButton").textContent = "Next question";
  } else {
    state.mock.current = state.mock.seeds[state.mock.round];
  }
  $("mockControls").classList.add("hidden");
  $("answerForm").classList.remove("hidden");
  addMessage("interviewer", "Interviewer", state.mock.current.prompt);
  updateMockHeader();
  resetTimer();
}

function finishMock() {
  const scores = state.mock.history.map(item => item.result.score ?? 0);
  const average = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const allMissing = state.mock.history.flatMap(item => item.result.missing?.map(x => x.label) || []);
  const gap = allMissing.sort((a, b) => allMissing.filter(x => x === b).length - allMissing.filter(x => x === a).length)[0];
  const summary = llmReady()
    ? "Average model score"
    : "Average concept coverage";
  addMessage("feedback", "Interview complete", `${summary}: ${average}/100.\nMost useful next focus: ${gap || "answer compression and sharper tradeoffs"}.\n\nStrong interview answers make one claim, explain the mechanism, then volunteer a failure mode before the interviewer has to ask.`);
  $("answerForm").classList.add("hidden");
  $("mockControls").classList.remove("hidden");
  $("continueMockButton").classList.add("hidden");
  state.mock.complete = true;
  stopTimer();
}

function updateMockHeader() {
  $("mockRound").textContent = `Question ${Math.min(state.mock.round + 1, state.mock.seeds.length)} of ${state.mock.seeds.length}${state.mock.depth ? " · follow-up" : ""}`;
}

function resetTimer(seconds = 120) {
  stopTimer();
  state.timer.remaining = seconds;
  renderTimer();
}

function toggleTimer() {
  if (state.timer.id) {
    stopTimer();
    return;
  }
  $("timerButton").classList.add("running");
  $("timerButton").querySelector("small").textContent = "pause";
  state.timer.id = setInterval(() => {
    state.timer.remaining -= 1;
    renderTimer();
    if (state.timer.remaining <= 0) {
      stopTimer();
      $("timerButton").classList.add("expired");
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(state.timer.id);
  state.timer.id = null;
  $("timerButton").classList.remove("running");
  $("timerButton").querySelector("small").textContent = "start";
}

function renderTimer() {
  const minutes = Math.floor(state.timer.remaining / 60).toString().padStart(2, "0");
  const seconds = (state.timer.remaining % 60).toString().padStart(2, "0");
  $("timerText").textContent = `${minutes}:${seconds}`;
  $("timerButton").classList.toggle("expired", state.timer.remaining === 0);
}

function startDictation() {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    $("micButton").textContent = "Unavailable";
    return;
  }
  const recognition = new Recognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = "en-US";
  const original = $("answerInput").value;
  recognition.onstart = () => { $("micButton").textContent = "Listening…"; };
  recognition.onresult = event => {
    let transcript = "";
    for (let i = event.resultIndex; i < event.results.length; i++) transcript += event.results[i][0].transcript;
    $("answerInput").value = `${original} ${transcript}`.trim();
  };
  recognition.onend = () => { $("micButton").textContent = "Dictate"; };
  recognition.start();
}

function scoreConcept(query, concept) {
  const words = query.toLowerCase().split(/[^a-z0-9@]+/).filter(word => word.length > 2);
  const question = concept.q.toLowerCase();
  const terms = concept.terms.join(" ").toLowerCase();
  const answer = `${concept.a} ${concept.topic}`.toLowerCase();
  return words.reduce((score, word) => {
    const documentFrequency = concepts.filter(item =>
      `${item.q} ${item.a} ${item.terms.join(" ")}`.toLowerCase().includes(word)
    ).length;
    const specificity = Math.max(1, 6 - documentFrequency);
    if (question.includes(word)) return score + 5 + specificity;
    if (terms.includes(word)) return score + 3 + specificity;
    if (answer.includes(word)) return score + 1;
    return score;
  }, 0);
}

async function answerQuestion(query) {
  if (!query.trim()) return;
  if (llmReady()) {
    $("askResponse").classList.remove("hidden");
    $("askResponse").innerHTML = "<h3>Thinking...</h3>Building a concise interview-grade answer and follow-up.";
    try {
      const response = await answerQuestionWithLlm(query);
      state.askHistory.push({ q: query, a: response.answer });
      state.askHistory = state.askHistory.slice(-8);
      localStorage.setItem("rtp_ask_history", JSON.stringify(state.askHistory));
      $("askResponse").innerHTML = `<h3>${escapeHtml(response.title || query)}</h3>${escapeHtml(response.answer)}\n\nPush yourself: ${escapeHtml(response.followup || "What hidden assumption would an interviewer challenge?")}`;
      return;
    } catch (error) {
      $("askResponse").innerHTML = "";
      answerQuestionOffline(query, error);
      return;
    }
  }
  answerQuestionOffline(query);
}

async function answerQuestionWithLlm(query) {
  const text = await callLlm([
    { role: "system", content: LLM_SYSTEM_PROMPT },
    {
      role: "user",
      content: `Answer this prep question for Haidar, then ask one sharp follow-up.

Question:
${query}

Recent Ask history:
${state.askHistory.slice(-5).map(item => `Q: ${item.q}\nA: ${item.a}`).join("\n\n") || "None"}

Relevant curriculum:
${curriculumContext(query)}

Return JSON only:
{
  "title": "short title",
  "answer": "compact phone-readable answer with mechanisms, equations if useful, and failure modes",
  "followup": "one interviewer-style follow-up question"
}`
    }
  ], { maxOutputTokens: 900 });
  return parseJsonObject(text);
}

function answerQuestionOffline(query, error = null) {
  const ranked = concepts.map((concept, index) => ({ concept, index, score: scoreConcept(query, concept) }))
    .sort((a, b) => b.score - a.score);
  let matches = ranked.filter(item => item.score > 0).slice(0, 2);
  const contextualFollowup = /^(why|how|what|when|compare|and|but|does|can|could|would)\b/i.test(query.trim());
  if (state.askContext && contextualFollowup && (!matches.length || matches[0].score < 8)) {
    matches = [
      { concept: state.askContext, score: 8 },
      ...ranked.filter(item => item.concept !== state.askContext && item.score > 0).slice(0, 1)
    ];
  }
  $("askResponse").classList.remove("hidden");
  if (!matches.length) {
    $("askResponse").innerHTML = `<h3>I don't have a close match yet.</h3>Try asking about Transformers, post-training, RL, agents, evals, classical ML, MoE, or distributed training.${error ? `\n\nLLM note: ${escapeHtml(error.message)}` : ""}`;
    return;
  }
  const primary = matches[0].concept;
  const related = matches[1]?.concept;
  state.askContext = primary;
  $("askResponse").innerHTML = `<h3>${escapeHtml(primary.q)}</h3>${escapeHtml(primary.a)}${related ? `\n\nRelated angle: ${escapeHtml(related.q)}\n${escapeHtml(related.a)}` : ""}\n\nPush yourself: ${escapeHtml(makeFollowup(primary))}${error ? `\n\nLLM note: ${escapeHtml(error.message)}` : ""}`;
}

function makeFollowup(concept) {
  const prompts = {
    "Transformers": "What assumption makes this work, and what breaks at frontier scale?",
    "RL & Post-training": "How would you detect that optimizing this objective is making the true behavior worse?",
    "Agents & Evals": "How could an agent game this measurement, and how would you harden it?",
    "Classical ML": "Which distributional assumption is hidden in this explanation?",
    "Foundations": "Which mathematical condition would make this intuition fail?",
    "Generative Models": "What is the training target, and what changes at sampling time?",
    "ML Engineering": "What invariant or measurement would expose the bug fastest?",
    "Scaling Systems": "Where are the bytes moved, and can communication overlap computation?"
  };
  return prompts[concept.topic];
}

function renderSuggestions() {
  const questions = [
    "Why can RL beat SFT?",
    "GRPO vs PPO",
    "Forward vs reverse KL",
    "Debug NaNs in training",
    "Why FlashAttention works",
    "Diffusion vs flow matching",
    "How does RoPE work?",
    "Why do MoEs collapse?",
    "How can code evals be gamed?",
    "Explain FSDP"
  ];
  $("suggestedQuestions").innerHTML = "";
  questions.forEach(question => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "suggestion";
    button.textContent = question;
    button.addEventListener("click", () => {
      $("askInput").value = question;
      answerQuestion(question);
    });
    $("suggestedQuestions").appendChild(button);
  });
}

function renderLibrary() {
  const search = $("librarySearch").value.toLowerCase();
  const filtered = concepts.filter(card => `${card.q} ${card.a} ${card.topic}`.toLowerCase().includes(search));
  $("libraryCount").textContent = filtered.length;
  $("libraryList").innerHTML = "";
  filtered.forEach(card => {
    const item = document.createElement("article");
    item.className = "library-item";
    item.innerHTML = `<button type="button"><span class="pill">${escapeHtml(card.topic)}</span><h3>${escapeHtml(card.q)}</h3><p>${escapeHtml(card.level)} · tap to study</p></button>`;
    item.querySelector("button").addEventListener("click", () => {
      state.deck = "all";
      $("deckSelect").value = "all";
      state.position = state.order.indexOf(concepts.indexOf(card));
      state.revealed = false;
      setView("study");
      renderStudy();
    });
    $("libraryList").appendChild(item);
  });
}

function renderConnection() {
  const hasKey = Boolean(currentApiKey());
  $("connectionStatus").textContent = state.llm.busy
    ? "LLM thinking"
    : hasKey && navigator.onLine
      ? `${providerLabel()} ready`
      : navigator.onLine
        ? "Offline fallback"
        : "Offline mode";
  $("connectionStatus").classList.toggle("offline", !navigator.onLine || !hasKey);
  $("llmSettingsButton").textContent = hasKey ? "LLM on" : "LLM off";
  $("llmSettingsButton").classList.toggle("ready", hasKey);
  $("providerSelect").value = state.llm.provider;
  $("apiKeyInput").value = currentApiKey();
  $("apiKeyInput").placeholder = state.llm.provider === "openrouter" ? "sk-or-..." : "sk-...";
  $("modelInput").value = currentModel();
  $("modelInput").placeholder = defaultModelForProvider(state.llm.provider);
  if ($("drillButton")) {
    $("drillButton").disabled = !llmReady();
    $("drillButton").textContent = llmReady() ? "Ask LLM to drill this card" : "Add API key for LLM drill";
  }
}

document.querySelectorAll(".nav-button").forEach(button => button.addEventListener("click", () => setView(button.dataset.view)));
$("deckSelect").addEventListener("change", event => { state.deck = event.target.value; state.position = 0; state.revealed = false; renderStudy(); });
$("shuffleButton").addEventListener("click", shuffleStudy);
$("revealButton").addEventListener("click", () => { state.revealed = !state.revealed; renderStudy(); });
$("drillButton").addEventListener("click", drillCurrentCard);
$("reviewButton").addEventListener("click", () => rateCard("review"));
$("solidButton").addEventListener("click", () => rateCard("solid"));
$("previousButton").addEventListener("click", () => moveStudy(-1));
$("nextButton").addEventListener("click", () => moveStudy(1));
$("answerForm").addEventListener("submit", event => { event.preventDefault(); submitMockAnswer($("answerInput").value); });
$("timerButton").addEventListener("click", toggleTimer);
$("micButton").addEventListener("click", startDictation);
$("continueMockButton").addEventListener("click", continueMock);
$("newMockButton").addEventListener("click", () => { $("continueMockButton").classList.remove("hidden"); startMock(); });
$("askForm").addEventListener("submit", event => { event.preventDefault(); answerQuestion($("askInput").value); });
$("librarySearch").addEventListener("input", renderLibrary);
$("llmSettingsButton").addEventListener("click", () => $("llmSettings").classList.toggle("hidden"));
$("providerSelect").addEventListener("change", event => {
  state.llm.provider = event.target.value;
  saveLlmSettings();
  renderStudy();
});
$("saveKeyButton").addEventListener("click", () => {
  state.llm.provider = $("providerSelect").value;
  state.llm.keys[state.llm.provider] = $("apiKeyInput").value.trim();
  state.llm.models[state.llm.provider] = $("modelInput").value.trim() || defaultModelForProvider(state.llm.provider);
  saveLlmSettings();
  $("llmSettingsNote").textContent = currentApiKey() ? `${providerLabel()} mode is on for Mock, Ask, and Study drills.` : `Offline fallback is active until you add a ${providerLabel()} key.`;
  renderStudy();
});
$("clearKeyButton").addEventListener("click", () => {
  state.llm.keys[state.llm.provider] = "";
  $("apiKeyInput").value = "";
  saveLlmSettings();
  $("llmSettingsNote").textContent = `${providerLabel()} key cleared. Offline fallback is active.`;
  renderStudy();
});
window.addEventListener("online", renderConnection);
window.addEventListener("offline", renderConnection);

let installPrompt = null;
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  $("installButton").classList.add("visible");
});
$("installButton").addEventListener("click", async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  $("installButton").classList.remove("visible");
});

if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js"));

renderConnection();
renderSuggestions();
renderStudy();
