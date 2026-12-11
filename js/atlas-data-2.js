/* data mining atlas: content part 2 (classification, Sessions 3–4) */
(function () {
const A = DM.atlas;
const N = o => A.nodes.push(o);
const E = (from, to, type, why) => A.edges.push({ from, to, type, why });

N({ id: "cls", n: "Classification", a: "cls", k: "area", l: "l2", s: "def", sl: "Sessions 3–4, slides 1–12", sup: "supervised",
  d: "Given training records with attributes and one class attribute, learn a model that predicts the class of previously unseen records as accurately as possible.",
  why: "Prediction of a known kind of label: spam or not, sick or healthy, which species. The brain cannot handle unorganized data beyond its limits (Dunbar's number, slide 2).",
  io: { in: "A training set of records with attributes and a class label; a separate test set.", lab: "Yes: labels are required (supervised).", out: "A model that assigns a class to a new record." },
  how: { steps: ["Training set → learning algorithm → learn model (induction).", "Apply model to the test set (deduction) to measure accuracy.", "Data preparation first: cleaning, relevance analysis (feature selection), transformation (generalize, normalize)."] },
  use: ["You know the categories in advance and have labelled examples.", "The question says \"predict\", \"assign\", \"flag\", \"detect whether\" with known categories."],
  avoid: ["No labels, or the categories are not known yet: that is clustering."],
  clue: ["\"labelled\", \"known classes\", \"predict whether\", \"training set\", \"test set\""],
  trap: ["Classification vs clustering is decided by labels, not by the domain."],
  just: "State that labels exist (or can be obtained), what the classes are, and which features predict them.",
  conf: [["clu", "Clustering has no class labels; it discovers groups."]], ex: ["5.1", "5.2", "1.4"] });
N({ id: "supunsup", n: "Supervised vs unsupervised learning", a: "cls", k: "concept", p: "cls", l: "l2", s: "def", sl: "Sessions 3–4, slides 4–5",
  d: "Supervised: training data has class labels and new data is classified from it. Unsupervised: class labels are unknown; the aim is to establish whether clusters exist.",
  why: "This single distinction decides between classification and clustering in scenario questions.",
  how: { steps: ["Do I have labelled examples of what I want to predict? Yes → supervised (classification).", "No, I want to discover the groups → unsupervised (clustering)."] },
  trap: ["Supervised/unsupervised is defined on the slides for classification and clustering. The slides do not classify association rules this way [ns]."],
  ex: ["5.1", "5.2"] });
N({ id: "clseval", n: "Evaluation criteria for classifiers", a: "cls", k: "concept", p: "cls", l: "l2", s: "def", sl: "Sessions 3–4, slide 12",
  d: "Predictive accuracy, speed and scalability, robustness (noise, missing values), scalability, interpretability.",
  use: ["When comparing two classifiers beyond accuracy, e.g. decision trees win on interpretability, neural networks lose on it."] });

/* --- decision trees and impurity --- */
N({ id: "dtree", n: "Decision tree induction", a: "cls", k: "algorithm", p: "cls", l: "l2", s: "tree", sl: "Sessions 3–4, slides 8–16, 24, 37", sup: "supervised",
  d: "Greedy, top-down, recursive divide-and-conquer algorithm that builds a tree of attribute tests; each leaf is a class.",
  why: "Produces an interpretable model (readable rules) that is cheap to build and fast to classify. Story: ID3 (Quinlan, 1986) reached 100% on a chess endgame without mimicking human thinking (slide 9).",
  io: { in: "Labelled records; attributes are categorical (continuous ones discretized in advance, slide 13).", lab: "Yes.", out: "A tree: internal nodes test attributes, leaves give a class; can be read as if-then rules." },
  how: { idea: "At each node pick the attribute whose split makes the children purest.", steps: [
    "Start with all training examples at the root.",
    "Choose the test attribute by a heuristic / statistical measure (e.g. information gain).",
    "Partition the examples by that attribute; recurse on each partition.",
    "Stop when all samples at a node belong to the same class, or no samples are left."],
    ex: "Slide 10: Refund = Yes → NO; else Married → NO; else TaxInc < 80K → NO, > 80K → YES." },
  use: ["You need an interpretable model or rules.", "Mostly categorical attributes, modest size."],
  avoid: ["Correlated attributes (axis-parallel splits handle them poorly).", "Streaming data.", "Without pruning it overfits."],
  alt: [["rforest", "Random forest trades interpretability for accuracy and stability."], ["nb", "Naive Bayes is also simple but probabilistic and assumes independent attributes."]],
  clue: ["\"interpretable\", \"rules\", \"which attribute to split on\", \"information gain\""],
  trap: ["Greedy: it never revisits an earlier split.", "Information gain favours attributes with many values."],
  ex: ["2.2"] });
N({ id: "impurity", n: "Node impurity measures", a: "cls", k: "family", p: "dtree", l: "l2", s: "impurity", sl: "Sessions 3–4, slides 16–21",
  d: "Numbers for how mixed the classes at a node are: entropy, Gini index, classification error. All are 0 for a pure node and peak at a 50/50 split (two classes).",
  why: "The greedy tree prefers splits whose children are homogeneous, which needs a measure of impurity.",
  how: { ex: "16 moons / 14 circles: entropy 0.9968, Gini 0.4978, error 0.4667: all near their maximum (slides 18–21)." } });
N({ id: "entropy", n: "Entropy", a: "cls", k: "measure", p: "impurity", l: "l2", s: "impurity", sl: "Sessions 3–4, slides 17–19",
  d: "H = −Σ pᵢ log₂ pᵢ: randomness / surprise / uncertainty (Claude Shannon). 0 for a pure node; maximum log₂(number of classes).",
  how: { ex: "P(1,0,0,0) → 0; P(0.25 × 4) → 2 bits. Two classes: maximum 1 at p = 0.5." },
  conf: [["gini", "Same idea, different scale: Gini max 0.5 for 2 classes, entropy max 1."]] });
N({ id: "gini", n: "Gini index", a: "cls", k: "measure", p: "impurity", l: "l2", s: "impurity", sl: "Sessions 3–4, slide 20",
  d: "Gini(D) = 1 − Σ pⱼ²: chance that two randomly picked records have different classes. From Corrado Gini's inequality measure. Max 0.5 for two classes." });
N({ id: "cerr", n: "Classification error", a: "cls", k: "measure", p: "impurity", l: "l2", s: "impurity", sl: "Sessions 3–4, slide 21",
  d: "1 − max pᵢ: the fraction misclassified if every record at the node gets the majority class." });
N({ id: "infogain", n: "Information gain", a: "cls", k: "measure", p: "dtree", l: "l2", s: "gain", sl: "Sessions 3–4, slides 22–23",
  d: "Δ = I(parent) − Σ (N(vⱼ)/N) · I(vⱼ): how much impurity drops after splitting on an attribute. Choose the attribute with the highest gain.",
  io: { in: "Class counts at the parent and in each child after splitting on one attribute.", out: "A number ≥ 0; higher = better split." },
  how: { steps: ["Compute the parent's impurity.", "For each attribute value, compute the child's impurity.", "Weight each child by its share of records and add.", "Gain = parent − weighted children."],
    ex: "buys_computer (14 records): age 0.261, student 0.152, credit 0.048, income 0.029 → age goes at the root." },
  trap: ["Forgetting to weight children by size.", "Biased toward attributes with many values (age has 5): small partitions look purer (Limitation of Information Gain quiz).", "Low gain = children look like the parent; high gain = some child differs a lot from the parent (and equal-sized partitions help)."],
  conf: [["entropy", "Entropy measures one node; information gain compares parent and children."], ["fss", "Gain ranks attributes for a tree; feature subset selection is the general preprocessing idea [i]."]] });

/* --- evaluation --- */
N({ id: "clsevalfam", n: "Evaluating classifiers", a: "cls", k: "family", p: "cls", l: "l2", s: "metrics", sl: "Sessions 3–4, slides 25–37, 53",
  d: "Confusion matrix and the metrics built from it, ROC/AUC, confidence intervals for accuracy, and overfitting checks on a test set.",
  why: "A model is only useful if it works on unseen data, and \"works\" depends on which mistakes are costly.", ex: ["2.1", "2.2"] });
N({ id: "confusion", n: "Confusion matrix", a: "cls", k: "concept", p: "clsevalfam", l: "l2", s: "metrics", sl: "Sessions 3–4, slides 26–28",
  d: "Table of actual vs predicted classes: a = TP, b = FN, c = FP, d = TN (two classes); for many classes, the diagonal is correct.",
  how: { steps: ["Rows = actual, columns = predicted.", "Precision of a class = diagonal ÷ column sum; recall = diagonal ÷ row sum.", "Micro: pool counts (= accuracy for single-label multi-class). Macro: average per-class scores."], ex: "Slide 28: micro 0.776, macro precision 0.719, macro recall 0.690." },
  trap: ["The slide prints \"Macro Precision\" twice; the second is macro recall."] });
N({ id: "accuracy", n: "Accuracy", a: "cls", k: "measure", p: "clsevalfam", l: "l2", s: "metrics", sl: "Sessions 3–4, slide 27",
  d: "(a + d) / (a + b + c + d): fraction of all predictions that are correct.",
  avoid: ["Rare classes: always predicting the majority gives high accuracy and zero recall [i: the fraud illustration is mine]."], ex: ["2.1", "2.2"] });
N({ id: "precision", n: "Precision", a: "cls", k: "measure", p: "clsevalfam", l: "l2", s: "metrics", sl: "Sessions 3–4, slides 27, 29",
  d: "a / (a + c): of everything predicted positive, how much really is. Biased toward C(Yes|Yes) and C(Yes|No).",
  use: ["False positives are the costly mistake: irrelevant search results, letting a stranger through a door lock, real email sent to spam (mock exam 2.1 A–C)."],
  conf: [["recall", "Precision looks at the predicted-yes column; recall at the actual-yes row."]], just: "Define the positive class, say what an FP costs vs an FN, then pick the metric.", ex: ["2.1", "2.2"] });
N({ id: "recall", n: "Recall", a: "cls", k: "measure", p: "clsevalfam", l: "l2", s: "metrics", sl: "Sessions 3–4, slides 27, 29",
  d: "a / (a + b): of all real positives, how many were caught. Biased toward C(Yes|Yes) and C(No|Yes). Equals the true positive rate in ROC.",
  use: ["False negatives are the costly mistake: missing a sick patient, missing a depressed student (mock exam 2.1 D, 2.2)."],
  conf: [["precision", "Recall punishes misses; precision punishes false alarms."]], ex: ["2.1", "2.2"] });
N({ id: "fmeasure", n: "F-measure", a: "cls", k: "measure", p: "clsevalfam", l: "l2", s: "metrics", sl: "Sessions 3–4, slides 27, 29",
  d: "F = 2rp / (r + p) = 2a / (2a + b + c): balances precision and recall; ignores true negatives.",
  use: ["Both kinds of mistakes matter and one class is rare."], ex: ["2.1"] });
N({ id: "roc", n: "ROC curve and AUC", a: "cls", k: "measure", p: "clsevalfam", l: "l3", s: "roc", sl: "Sessions 3–4, slide 53",
  d: "ROC plots true positive rate against false positive rate across classification thresholds; AUC is the area under it (1.0 perfect ranking, 0.5 random).",
  use: ["Comparing classifiers independent of one threshold [i]."] });
N({ id: "signif", n: "Confidence interval and test of significance", a: "cls", k: "technique", p: "clsevalfam", l: "l2", s: "signif", sl: "Sessions 3–4, slides 30–33",
  d: "Accuracy measured on N test records is an estimate; a confidence interval gives the range the true accuracy likely lies in. Larger N → narrower interval.",
  why: "85% on 30 records is not necessarily better than 75% on 5000 (slide 30).",
  how: { math: "p = [2·N·ac + Z² ± Z√(Z² + 4·N·ac − 4·N·ac²)] / [2(N + Z²)]; Z = 1.96 for 95%",
    steps: ["Each prediction is a Bernoulli trial; for N > 30 accuracy is approximately normal.", "Compute the interval with the formula (slide 31).", "Comparing two results (mock exam formula sheet): d = |p₁ − p₂|, σ² = p₁(1−p₁)/n₁ + p₂(1−p₂)/n₂, dₜ = d ± 1.96σ. If the interval contains 0, the difference is not significant."],
    ex: "Slide 33: ac = 0.8, N = 100 → [0.711, 0.867]." },
  use: ["Two accuracies or proportions from different sample sizes: is the difference real?"],
  trap: ["Comparing raw percentages without the sample sizes.", "The mock exam supplies the difference-interval formula; use it rather than eyeballing overlap [i]."],
  ex: ["4.2"] });
N({ id: "overfit", n: "Underfitting and overfitting", a: "cls", k: "concept", p: "clsevalfam", l: "l2", s: "overfit", sl: "Sessions 3–4, slides 35–36",
  d: "Underfitting: model too simple, training and test errors both large. Overfitting: training error keeps dropping while test error rises.",
  why: "Judging a model on training data hides overfitting; only test data shows generalization.",
  how: { steps: ["Compare training vs test performance; a large drop = overfitting.", "Causes (quiz): noise, training set too small, memorizing training data, too many parameters.", "Fix: pre-pruning (stop early) or post-pruning (grow, then remove branches using separate data)."],
    ex: "Mock exam 2.2: system A precision 0.95 → 0.73 from training to testing; B drops only ~0.05: A overfits, B is better." },
  clue: ["training vs testing columns", "\"memorized\"", "performance drops on new data"],
  ex: ["2.2"] });
N({ id: "pruning", n: "Pruning", a: "cls", k: "technique", p: "overfit", l: "l2", s: "overfit", sl: "Sessions 3–4, slide 36; slide 60 (network pruning)",
  d: "Pre-pruning halts tree construction early (hard to choose the threshold); post-pruning removes branches from a fully grown tree, using data different from the training data. Network pruning removes less important connections of a neural net." });

/* --- ensembles and Bayes --- */
N({ id: "bagging", n: "Bagging", a: "cls", k: "technique", p: "cls", l: "l3", s: "rf", sl: "Sessions 3–4, slide 40", sup: "supervised",
  d: "Bootstrap Aggregating: build several training sets by sampling with replacement, train a model on each, combine by majority vote.",
  why: "Reduces variance: predictions become more stable than one tree's.", conf: [["rforest", "Random forest = bagging + random feature subsets at each split."]] });
N({ id: "rforest", n: "Random forest", a: "cls", k: "algorithm", p: "cls", l: "l3", s: "rf", sl: "Sessions 3–4, slides 39–42", sup: "supervised",
  d: "Bagging of decision trees plus random feature selection: at each split only a random subset of attributes is considered (Breiman, 2001).",
  why: "Makes the trees less similar; less correlated trees → a stronger forest.",
  io: { in: "Labelled records.", lab: "Yes.", out: "Majority vote of many trees." },
  how: { steps: ["Draw a bootstrap sample (with replacement) for each tree.", "Grow each tree; at every split choose among a random subset of attributes.", "Classify by majority vote."] },
  use: ["You want better accuracy and stability than a single tree and can give up readability."],
  trap: ["It is not weighted voting and not sampling without replacement."],
  conf: [["bagging", "Plain bagging uses all attributes at every split."], ["dtree", "One tree: interpretable but unstable."]] });
N({ id: "bayesthm", n: "Bayes theorem", a: "cls", k: "concept", p: "cls", l: "l3", s: "bayes", sl: "Sessions 3–4, slides 44–45",
  d: "P(C | A) = P(A | C) P(C) / P(A).",
  how: { ex: "Slide 45: 1% have a defect, 90% detected, 9.6% false positives → P(defect | positive) = 0.009 / 0.10404 ≈ 8.7% (base-rate trap)." } });
N({ id: "nb", n: "Naive Bayes classifier", a: "cls", k: "algorithm", p: "cls", l: "l3", s: "nb", sl: "Sessions 3–4, slides 43, 46–49", sup: "supervised",
  d: "Choose the class C maximizing P(C) · Π P(xₖ | C), assuming attributes are independent given the class.",
  io: { in: "Labelled records (probabilities estimated from them).", lab: "Yes.", out: "The most probable class." },
  how: { steps: ["Estimate P(C) and P(xₖ | C) from the training data.", "For a new record multiply them per class.", "Pick the largest (P(A₁…Aₙ) is the same for every class, so it can be dropped)."] },
  use: ["Easy to implement; good results in most cases (slide 49)."], avoid: ["Strongly dependent attributes (age, family history, symptoms): use a Bayesian network."],
  conf: [["bayesnet", "A Bayesian network keeps the dependencies that Naive Bayes assumes away."]] });
N({ id: "bayesnet", n: "Bayesian belief network", a: "cls", k: "model", p: "cls", l: "l3", s: "nb", sl: "Sessions 3–4, slides 50–52",
  d: "Nodes = variables, edges = direct dependencies; each variable depends only on its parents (Judea Pearl). Evidence updates beliefs through the network." });

/* --- neural networks --- */
N({ id: "nn", n: "Neural networks and backpropagation", a: "cls", k: "algorithm", p: "cls", l: "l3", s: "nn", sl: "Sessions 3–4, slides 54–61", sup: "supervised",
  d: "Layers of neurons (input, hidden, output) with weighted connections, trained by backpropagation: forward pass, error at the output, errors propagated backward, weights updated.",
  why: "A single perceptron learns only a linear boundary and cannot solve XOR (Minsky & Papert, 1969); hidden layers trained with backprop (1986) learn internal representations.",
  io: { in: "Labelled numeric inputs.", lab: "Yes (target Tⱼ in the error).", out: "Output activations (class scores)." },
  how: { math: "Iⱼ = Σ wᵢⱼOᵢ + θⱼ; Oⱼ = 1/(1 + e^−Iⱼ); output Errⱼ = Oⱼ(1−Oⱼ)(Tⱼ−Oⱼ); hidden Errⱼ = Oⱼ(1−Oⱼ) Σ Errₖwⱼₖ; wᵢⱼ += l·Errⱼ·Oᵢ; θⱼ += l·Errⱼ",
    steps: ["Initialize weights randomly.", "Forward: weighted sum + bias, sigmoid.", "Backward: output error, then hidden errors from the layer above.", "Update weights and biases with learning rate l.", "Stop when weight changes, error rate or iteration count hit a threshold."],
    ex: "Textbook example in the portal: x = (1, 0, 1), target 1 → O₆ = 0.474, Err₆ = 0.1311, w₄₆ → −0.261." },
  use: ["Complex non-linear patterns with lots of labelled data."],
  avoid: ["Small data (memorizes, overfits); need to explain decisions (black box); limited compute (quizzes: limitations of NNs)."],
  trap: ["\"Can't learn non-linear relationships\" describes the single perceptron, not multilayer networks.", "h(N + m) weights for one hidden layer."],
  conf: [["dtree", "Trees are interpretable; neural networks are black boxes."]] });
N({ id: "perceptron", n: "Perceptron", a: "cls", k: "model", p: "nn", l: "l3", s: "nn", sl: "Sessions 3–4, slides 55–56",
  d: "Rosenblatt (1957): a neuron whose weights are updated from classification errors; learns a linear boundary only. Built on the 1943 threshold neuron." });
N({ id: "vanish", n: "Vanishing gradient and ReLU", a: "cls", k: "concept", p: "nn", l: "l3", s: "nn", sl: "Sessions 3–4, slide 61",
  d: "Gradients shrink as they propagate back through many (sigmoid) layers, so early layers learn very slowly. ReLU(x) = max(0, x) helps (AlexNet, 2012).",
  how: { idea: "The sigmoid factor O(1 − O) is at most 0.25, so the error shrinks at every layer it passes [i: the 0.25 bound is my explanation]." } });
N({ id: "cnn", n: "Convolutional neural network (CNN)", a: "cls", k: "algorithm", p: "nn", l: "l3", s: "cnn", sl: "Sessions 3–4, slides 62–72", sup: "supervised",
  d: "A neural network for images: convolution layers (small filters slid over the image) → pooling → (repeat) → flatten → fully connected → softmax.",
  why: "Patterns are small, appear in different regions, and survive subsampling: local filters with shared weights need far fewer parameters than fully connected layers (slide 65).",
  how: { steps: ["Convolution: multiply a 3×3 filter element-wise with each window and sum → feature map (slide 67).", "Max pooling: keep the strongest value per region (slide 69).", "Flatten → fully connected → softmax → label."], ex: "Slide 67 → feature map [4 3 4 / 2 4 3 / 2 3 4]; slide 69 pooling → [3 4 / 7 8]." },
  use: ["Image-like data with local, repeated patterns."], trap: ["CNNs do not fix interpretability or bias in training data; long-range sequence links are attention's job (quiz)."] });
N({ id: "knn", n: "k-nearest neighbor (kNN)", a: "cls", k: "algorithm", p: "cls", l: "l3", s: "other", sl: "Sessions 3–4, slides 74–75", sup: "supervised",
  d: "Non-parametric, instance-based: similar objects have similar outcomes. Classify a new instance by the majority label of its k nearest training instances.",
  io: { in: "Labelled training instances and a distance measure.", lab: "Yes.", out: "Majority class of the k neighbours." },
  how: { steps: ["Compute the distance from the new instance to all training instances.", "Find the k nearest.", "Assign the majority class."] },
  use: ["Similarity-based prediction; recommendation (find the k most similar users)."], avoid: ["Unscaled attributes or very high dimensions (distance problems) [i]."],
  conf: [["kmeans", "kNN is supervised classification with k neighbours; K-means is unsupervised clustering with K centres."]] });
N({ id: "svm", n: "Support vector machine (SVM)", a: "cls", k: "algorithm", p: "cls", l: "l3", s: "other", sl: "Sessions 3–4, slides 76–77", sup: "supervised",
  d: "Among the boundaries that separate the classes, choose the one with the largest margin; the nearest points that define it are the support vectors. Linear and non-linear classification." });

/* ---------- cross-links ---------- */
E("cls", "supunsup", "defined by", "Classification is the supervised case: training data has class labels (slide 4).");
E("dtree", "infogain", "uses", "The test attribute at each node is chosen by information gain (slide 13).");
E("infogain", "entropy", "uses", "Gain = parent impurity − weighted child impurity; entropy is the usual impurity measure.");
E("infogain", "gini", "uses", "Gini can replace entropy as I(·) in the gain formula (slide 22).");
E("dtree", "discretize", "requires", "Attributes are categorical; continuous ones are discretized in advance (slide 13).");
E("dtree", "overfit", "suffers from", "An unpruned tree keeps adding nodes: training error falls while test error rises (slide 35).");
E("pruning", "overfit", "fixes", "Pre- and post-pruning are the slide's ways to avoid overfitting (slide 36).");
E("rforest", "bagging", "is a type of", "Random forest = bagging + random feature selection at each split.");
E("rforest", "dtree", "uses", "A random forest is a committee of decision trees.");
E("nb", "bayesthm", "uses", "Naive Bayes applies Bayes theorem with the class-conditional independence assumption.");
E("bayesnet", "nb", "improves on", "Keeps the dependencies between attributes that Naive Bayes ignores (slide 50).");
E("nn", "perceptron", "improves on", "Hidden layers + backprop solve non-linearly-separable problems like XOR that one perceptron cannot.");
E("cnn", "nn", "is a type of", "A CNN is a neural network trained with backprop, with convolution and pooling layers.");
E("vanish", "nn", "limits", "Deep sigmoid networks learn slowly in early layers; ReLU helps.");
E("knn", "euclid", "uses", "kNN finds neighbours with a distance measure.");
E("precision", "confusion", "computed from", "Precision = a/(a+c), the predicted-yes column.");
E("recall", "confusion", "computed from", "Recall = a/(a+b), the actual-yes row.");
E("accuracy", "confusion", "computed from", "Accuracy = diagonal / total.");
E("fmeasure", "precision", "combines", "F = 2rp/(r+p).");
E("fmeasure", "recall", "combines", "F = 2rp/(r+p).");
E("roc", "recall", "uses", "True positive rate on the ROC curve = recall [i: identity mine].");
E("signif", "accuracy", "evaluates", "A confidence interval says how much to trust an accuracy measured on N records.");
E("overfit", "accuracy", "detected by", "Compare training vs test accuracy (and precision/recall).");
E("precision", "recall", "compared with", "Pick by which mistake costs more: FP → precision, FN → recall.");
})();
