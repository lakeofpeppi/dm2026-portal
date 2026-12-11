/* data mining atlas: content part 5 (mock exam map, cross-area links, practice scenarios, method-selection guide) */
(function () {
const A = DM.atlas;
const E = (from, to, type, why) => A.edges.push({ from, to, type, why });

/* ---------- mock final exam (Fall 2019 sample test). questions are paraphrased; see the original pdf for exact wording ---------- */
A.exam = [
  { id: "1.1", sec: "Data", pts: 5, q: "Give the type of each attribute in the DMexpress review table; turn total money spent into membership plans with data transformation; give the original and resulting types, the advantage, and a histogram.",
    nodes: ["attr", "ratio", "ordinal", "nominal", "discretize", "viz"], need: "Attribute types; discretization; histogram.",
    steps: ["Classify each column by the operations that make sense (User, Product, Summary nominal; Spent ratio; Rating and Sentiment ordinal).", "Discretize Spent into ranges (bins) → plans.", "Ratio → ordinal; simpler, robust to outliers, usable by algorithms that need categories, keeps order.", "Count customers per bin and draw bars."],
    mistakes: ["Calling Rating ratio or interval.", "Naming 'normalization' instead of discretization."] },
  { id: "1.2", sec: "Data", pts: 3, q: "Depending on the feature, identify outliers in the review table and justify.",
    nodes: ["outlier", "noise", "explore", "boxplot"], need: "Outlier vs noise; summary statistics.",
    steps: ["Look feature by feature.", "Spent: Tina ($1,897.55) far above everyone else (justify with comparison, median, or the mean jump).", "Summary: Ben's review is unrelated to the product (closer to noise)."],
    mistakes: ["Calling a one-of-a-kind nominal value (product name) an outlier.", "No numeric justification."] },
  { id: "1.3", sec: "Data", pts: 5, q: "Use a similarity measure to decide whether the two FitBit summaries or the two jogging-shoe summaries are more consistent.",
    nodes: ["jaccard", "cosine", "smc", "docdata"], need: "Jaccard (or cosine) on word sets; why not SMC.",
    steps: ["Choose Jaccard (sparse, asymmetric text).", "Turn each summary into a word set.", "FitBit 2/9 ≈ 0.22; shoes 3/7 ≈ 0.43 → shoes more consistent.", "Limitation: exact-word matching misses synonyms."],
    mistakes: ["Using SMC (shared absent words inflate it).", "No justification of the measure."] },
  { id: "1.4", sec: "Data", pts: 5, q: "From a box plot of 20 customers' 1–10 ratings for five purchase factors, which would be good classification features?",
    nodes: ["boxplot", "explore", "fss", "infogain"], need: "Reading box plots; feature selection idea.",
    steps: ["High box = important; short box = consistent.", "Price and Shipping high and tight → good; Reviews okay; Brand and Seller low/spread → weak.", "Caveat: confirm on real purchase data (e.g. information gain)."],
    mistakes: ["Only quoting ranges without the box (consistency)."] },
  { id: "2.1", sec: "Performance metrics", pts: 8, q: "Pick the most suitable metric for four scenarios: irrelevant search results, face-recognition door lock, spam filter, flagging possibly depressed students.",
    nodes: ["precision", "recall", "fmeasure", "accuracy", "confusion"], need: "FP vs FN cost.",
    steps: ["Define the positive class.", "Say what an FP and an FN cost.", "FP worse → precision (search, door lock, spam); FN worse → recall (depression).", "Both → F-measure, with justification."],
    mistakes: ["Answering with a method (decision tree) instead of a metric.", "Choosing accuracy for rare classes."] },
  { id: "2.2", sec: "Performance metrics", pts: 6, q: "Compare medical-imaging systems A and B from training and testing precision, recall and accuracy; which is better and what is wrong with the weaker one?",
    nodes: ["overfit", "recall", "precision", "accuracy"], need: "Train vs test; overfitting.",
    steps: ["Judge on testing columns.", "B wins every testing metric; recall matters (missed patients).", "A drops from 0.95 to 0.73 precision → overfitting (memorized training data).", "Causes and fixes: more data, simpler model, pruning."],
    mistakes: ["Choosing A from training scores.", "Not naming overfitting."] },
  { id: "3.1", sec: "Clustering", pts: 7, q: "For eight plotted 2-D datasets, choose the best clustering technique and justify.",
    nodes: ["kmeans", "dbscan", "agglo", "kmlim", "clutypes", "snn"], need: "Matching data shape, density and noise to methods.",
    steps: ["Round, well-separated blobs → K-means.", "Crescents, rings, spirals, noise → DBSCAN.", "Very different densities → caution: DBSCAN struggles; consider SNN or hierarchical [i]."],
    mistakes: ["Giving one method for all.", "No reference to shape, density or noise."] },
  { id: "3.2", sec: "Clustering", pts: 7, q: "Recommend MIN, MAX, group average or Ward's for hierarchical clustering of a dataset with three compact blobs and scattered noise between them.",
    nodes: ["linkage", "minlink", "maxlink", "avglink", "ward", "agglo"], need: "Linkage strengths and limitations.",
    steps: ["Noise between clusters → MIN would chain them together.", "Compact globular clusters → MAX, group average or Ward's suit them; Ward's/group average recommended."],
    mistakes: ["Choosing MIN because it 'handles shapes' when the issue is noise."] },
  { id: "4.1", sec: "Pre-quiz", pts: 7, q: "What are the limitations of K-means? Illustrate with examples.",
    nodes: ["kmeans", "kmlim", "initcent", "outlier", "kmedoids", "dbscan"], need: "Slide 21 limitations + initialization + outliers.",
    steps: ["Initial centroids; must choose K.", "Outliers drag the mean (1,2,3,8,9,10,25 example).", "Differing sizes, densities, non-globular shapes with pictures.", "Fixes: many clusters then merge, DBSCAN, K-medoids."],
    mistakes: ["Listing limitations without examples."] },
  { id: "4.2", sec: "Pre-quiz", pts: 7, q: "Two polls (45% of 200 vs 50% of 150) at 95% confidence: is support significantly higher in the second? Formula sheet provided.",
    nodes: ["signif"], need: "Difference-of-proportions interval.",
    steps: ["d = |0.45 − 0.50| = 0.05.", "σ² = 0.45·0.55/200 + 0.5·0.5/150 ≈ 0.0029 → σ ≈ 0.054.", "dₜ = 0.05 ± 1.96 × 0.054 ≈ [−0.056, 0.156].", "Contains 0 → not significant."],
    mistakes: ["Comparing 45% and 50% directly.", "Forgetting the sample sizes."] },
  { id: "5.1", sec: "Classification vs clustering", pts: 8, q: "For four scenarios (political ideology of posts, voter fraud, DNA into families, flagged offensive content by cause) choose clustering or classification and explain.",
    nodes: ["cls", "clu", "supunsup", "outana", "hier"], need: "Labels decide; outliers; taxonomy.",
    steps: ["Ask: are labelled examples of the target categories available?", "Known categories with labels → classification; discover groups → clustering.", "Fraud = rare unusual cases → outlier analysis / clustering-based detection [i].", "Families of species → hierarchical clustering (taxonomies, slide 30)."],
    mistakes: ["Deciding from the domain instead of label availability."] },
  { id: "5.2", sec: "Classification vs clustering", pts: 6, q: "Clustering lacks labels: what challenges arise and what should a data scientist pay attention to?",
    nodes: ["validity", "clu", "kmlim", "silhouette", "sse"], need: "Cluster validity.",
    steps: ["No ground truth → can't compute accuracy.", "Clusters appear even in noise → check clustering tendency.", "Choosing K, parameters, distance measure.", "Use internal indices (SSE, silhouette), external labels if any, domain review."] },
  { id: "6", sec: "Association rules", pts: 10, q: "Build an FP-tree with min_support = 3 from six investors' company holdings.",
    nodes: ["fpgrowth", "support", "transdata"], need: "FP-tree construction.",
    steps: ["Count each company; keep those with count ≥ 3.", "Sort by descending count (fix a tie order).", "Rewrite each transaction in that order, dropping infrequent items.", "Insert transactions into the tree; shared prefixes add counts; draw header-table links."],
    mistakes: ["Not sorting by frequency.", "Keeping infrequent items."] },
  { id: "7.1", sec: "Text mining", pts: 6, q: "For semantic similarity, question answering, search query interpretation and clinical-note extraction: BERT for everything, Word2Vec models per task, or neither?",
    nodes: ["bert", "w2v", "ner", "lm", "bow", "tfidf"], need: "Contextual vs static representations; task fit.",
    steps: ["Judge per task.", "Context-dependent meaning (similarity, QA, inference) favours BERT (GLUE tasks).", "Word2Vec is one vector per word: cheaper, but no context.", "Neither is automatically best: justify each task."] },
  { id: "7.2", sec: "Text mining", pts: 5, q: "Explain the difference between CBOW and skip-gram.",
    nodes: ["cbow", "skipgram", "w2v"], need: "Direction of prediction; advantages.",
    steps: ["CBOW: context → target.", "Skip-gram: target → context; better for rare words and semantic similarity.", "Window length defines context."] },
  { id: "7.3", sec: "Text mining", pts: 5, q: "Introduce multi-head attention.",
    nodes: ["multihead", "attn", "transformer", "bert"], need: "Self-attention + several heads.",
    steps: ["Self-attention: each word weighs every other word (softmax(QKᵀ/√d)V).", "Multi-head: several randomly initialized weight sets capture different aspects; outputs combined.", "Example: 'it' → 'animal'."] }
];

/* ---------- cross-area relationships ---------- */
E("prep", "dm", "prerequisite for", "Mining runs on preprocessed data (KDD slide 8).");
E("attrtrans", "kmeans", "prerequisite for", "K-means uses Euclidean distance, which needs comparable scales [i].");
E("attrtrans", "knn", "prerequisite for", "kNN's neighbours depend on scaled distances [i].");
E("euclid", "agglo", "used by", "The proximity matrix holds pairwise distances.");
E("cosine", "kmeans", "used by", "Closeness in K-means may be cosine (slide 17).");
E("cosine", "snn", "used by", "SNN starts from a similarity matrix such as cosine (slide 47).");
E("curse", "dbscan", "limits", "DBSCAN struggles with high-dimensional data.");
E("curse", "knn", "limits", "Nearest neighbours lose meaning when all distances look alike [i].");
E("outlier", "explore", "measured by", "Mean, range and variance are outlier-sensitive; the median is not.");
E("cls", "text", "applied to", "Text categorization is classification on text features (slide 10, Sessions 5–7).");
E("clu", "text", "applied to", "BERTopic clusters document embeddings by density (slide 127).");
E("assoc", "text", "applied to", "Lab 1 mined frequent patterns from document terms.");
E("nn", "lm", "foundation of", "RNNs, Transformers and Word2Vec are neural networks trained with backprop.");
E("sampling", "pam", "used by", "CLARA runs PAM on samples, so it depends on representative sampling.");

/* ---------- practice scenarios (new, written for practice: not from the mock exam) ---------- */
A.scenarios = [
  { id: "s1", t: "Loan applications", data: "5,000 past loan records: age, income, debt, employment years, and whether the loan was repaid or defaulted.", goal: "Decide whether a new applicant is likely to default, and explain the decision to the applicant.",
    opts: ["dtree", "kmeans", "apriori", "nn"], ans: "dtree",
    why: "Labels exist (repaid / defaulted) → classification. The bank must explain decisions → an interpretable model: decision tree rules.",
    whyNot: [["kmeans", "No: labels exist and the task is prediction, not discovering groups."], ["apriori", "No: not transaction data, and rules show co-occurrence, not a prediction model for one target."], ["nn", "Could predict, but is a black box; the explanation requirement favours a tree."]] },
  { id: "s2", t: "Shop baskets", data: "Two million supermarket receipts, each a list of products bought together.", goal: "Find product combinations to place near each other.",
    opts: ["apriori", "fpgrowth", "kmeans", "nb"], ans: "fpgrowth",
    why: "Transaction data + 'bought together' → association rules. With two million receipts and possibly long patterns, FP-Growth avoids candidate generation and repeated scans.",
    whyNot: [["apriori", "Correct family, but slower here: many scans and candidates."], ["kmeans", "Groups receipts, not item combinations."], ["nb", "Needs a class label to predict."]] },
  { id: "s3", t: "GPS points of delivery stops", data: "Thousands of 2-D map points; stops form winding clusters along streets, plus scattered one-off stops.", goal: "Find the busy areas and ignore the one-offs.",
    opts: ["kmeans", "dbscan", "maxlink", "kmedoids"], ans: "dbscan",
    why: "Non-globular (winding) shapes plus noise, and K unknown → density-based DBSCAN.",
    whyNot: [["kmeans", "Assumes round clusters; forces every one-off stop into a cluster."], ["maxlink", "Biased toward globular clusters; breaks long ones."], ["kmedoids", "Handles outliers better but still center-based."]] },
  { id: "s4", t: "Product reviews similarity", data: "Short reviews as word sets; most words appear in few reviews.", goal: "Measure how similar two reviews are.",
    opts: ["smc", "jaccard", "euclid", "mahal"], ans: "jaccard",
    why: "Sparse, asymmetric data: shared absent words mean nothing → Jaccard (or cosine on weighted vectors).",
    whyNot: [["smc", "Counts shared absent words, inflating similarity."], ["euclid", "Not suited to sparse word sets."], ["mahal", "Needs a covariance of numeric attributes."]] },
  { id: "s5", t: "Rare disease screening", data: "A classifier flags X-rays as disease / healthy; 1% of patients have the disease.", goal: "Pick the evaluation metric to optimize.",
    opts: ["accuracy", "precision", "recall", "roc"], ans: "recall",
    why: "Positive = disease. A false negative sends a sick patient home: the costly error → recall. Accuracy is misleading with a 1% class.",
    whyNot: [["accuracy", "Predicting 'healthy' for everyone gives 99% accuracy."], ["precision", "Punishes false alarms, which here only cost extra tests."], ["roc", "Useful for comparing models across thresholds, but the question asks which error to minimize."]] },
  { id: "s6", t: "Student survey with no labels", data: "Survey answers of 800 students on 12 study-habit questions (1–5 scales); nobody has defined student types.", goal: "Discover types of learners.",
    opts: ["dtree", "kmeans", "fpgrowth", "knn"], ans: "kmeans",
    why: "No labels, the goal is discovering groups → clustering; numeric scales of similar range → K-means is a reasonable start (check validity with SSE / silhouette).",
    whyNot: [["dtree", "Needs class labels."], ["knn", "Classifies new points using labelled neighbours."], ["fpgrowth", "Finds co-occurring items, not groups of students."]] },
  { id: "s7", t: "Customer data with very different scales", data: "Customers with annual spending ($0–$50,000) and visits per month (0–20).", goal: "Cluster customers with Euclidean distance.",
    opts: ["attrtrans", "discretize", "sampling", "aggregation"], ans: "attrtrans",
    why: "Spending would dominate Euclidean distance → standardize/normalize first (attribute transformation, slide 52's warning).",
    whyNot: [["discretize", "Turns numbers into categories; not needed for distance."], ["sampling", "Reduces rows, not scale problems."], ["aggregation", "Combines records; does not fix scales."]] },
  { id: "s8", t: "Two clusters, very different densities", data: "One tight dense cluster next to a wide sparse cluster, in 50 dimensions.", goal: "Cluster them correctly.",
    opts: ["dbscan", "snn", "kmeans", "minlink"], ans: "snn",
    why: "Varying densities and high dimensionality are exactly DBSCAN's weaknesses; SNN's shared-neighbour density is relative and its sparsification handles high dimensions.",
    whyNot: [["dbscan", "One Eps cannot fit both densities."], ["kmeans", "Chops the sparse cluster; also distance problems in 50-D."], ["minlink", "Chains through noise."]] },
  { id: "s9", t: "Choosing a split attribute", data: "Labelled records; candidate attributes Customer ID (unique per record), Region (4 values), Membership (2 values).", goal: "Pick the root split of a decision tree.",
    opts: ["infogain", "gini", "entropy"], ans: "infogain",
    why: "Use information gain, but beware its bias: Customer ID would give maximal gain with useless one-record partitions. Prefer a meaningful attribute (Region or Membership by gain).",
    whyNot: [["gini", "An impurity measure used inside gain, not a decision rule on its own."], ["entropy", "Measures one node; you need the drop from parent to children."]] },
  { id: "s10", t: "Search over course notes", data: "A chatbot must answer questions using the latest course documents, including exact codes like 'BM25'.", goal: "Reduce made-up answers.",
    opts: ["rag", "gpt3", "lda", "bow"], ans: "rag",
    why: "Grounding answers in retrieved documents fixes hallucination; hybrid retrieval combines BM25 (exact terms like 'BM25') with dense embeddings (meaning).",
    whyNot: [["gpt3", "Few-shot prompting alone still answers from memory and can hallucinate."], ["lda", "Finds topics, does not answer questions."], ["bow", "One possible retrieval representation, not a full answer pipeline."]] }
];

/* ---------- method-selection guide: start from the problem ---------- */
A.guide = {
  start: "goal",
  steps: {
    goal: { q: "What is your objective?", help: "Start from the problem, not the algorithm.", opts: [
      { t: "Predict a known category for new records", next: "labels" },
      { t: "Discover groups nobody has defined", next: "cshape" },
      { t: "Find things that occur together in transactions", next: "assocsize" },
      { t: "Find unusual objects", go: ["outana", "grubbs", "distout", "dbscan"], note: "Outlier analysis (Sessions 8–9, slides 62–71). DBSCAN also labels noise." },
      { t: "Measure how similar two objects are", next: "simtype" },
      { t: "Work with text", next: "texttask" },
      { t: "Judge a model or a result", next: "evaltype" } ] },
    labels: { q: "Do you have labelled training examples?", opts: [
      { t: "Yes", next: "clsneed" },
      { t: "No", next: "cshape", note: "Without labels this becomes clustering (Sessions 3–4, slide 4)." } ] },
    clsneed: { q: "What matters most?", opts: [
      { t: "An explanation / readable rules", go: ["dtree", "infogain", "pruning"], note: "Decision trees are interpretable; prune to avoid overfitting." },
      { t: "Stable accuracy, interpretability less important", go: ["rforest", "bagging"] },
      { t: "A simple probabilistic model", go: ["nb", "bayesnet"], note: "Naive Bayes assumes independent attributes; a Bayesian network keeps dependencies." },
      { t: "Complex patterns, lots of labelled data (e.g. images)", go: ["nn", "cnn"], note: "Black box; needs data and compute." },
      { t: "Similar records should get similar labels", go: ["knn", "euclid"] },
      { t: "The widest-margin boundary", go: ["svm"] } ] },
    cshape: { q: "What do the groups look like?", opts: [
      { t: "Round, similar size and density; K roughly known", go: ["kmeans", "sse"] },
      { t: "Round, but with outliers", go: ["kmedoids", "pam"] },
      { t: "Arbitrary shapes, noise, K unknown", go: ["dbscan", "kdist"] },
      { t: "Varying densities or very high dimensions", go: ["snn"] },
      { t: "Nested groups / a taxonomy is wanted", next: "linkq" } ] },
    linkq: { q: "Hierarchical clustering: what does the data have?", opts: [
      { t: "Long or irregular shapes, little noise", go: ["minlink"] },
      { t: "Compact clusters with noise between them", go: ["ward", "avglink", "maxlink"], note: "MIN would chain through the noise." } ] },
    assocsize: { q: "How large is the data / how long are the patterns?", opts: [
      { t: "Small, short patterns", go: ["apriori", "aprioriprin"] },
      { t: "Large, many long patterns", go: ["fpgrowth"] },
      { t: "Too many rules; which are interesting?", go: ["lift", "interest", "maxclosed"] } ] },
    simtype: { q: "What kind of data?", opts: [
      { t: "Numeric, similar scales", go: ["euclid", "minkowski"] },
      { t: "Numeric, different scales", go: ["attrtrans", "euclid"], note: "Standardize first." },
      { t: "Numeric, correlated attributes", go: ["mahal"] },
      { t: "Binary, 0 and 1 equally meaningful", go: ["smc"] },
      { t: "Sparse sets / baskets / word sets", go: ["jaccard"] },
      { t: "Documents with term weights", go: ["cosine", "tfidf"] } ] },
    texttask: { q: "What do you need from the text?", opts: [
      { t: "Prepare words (segment, tag, normalize)", go: ["wordseg", "pos", "stem"] },
      { t: "Keyword-based document vectors", go: ["bow", "tfidf", "bm25"] },
      { t: "Word meaning / similarity", go: ["w2v", "cbow", "skipgram"] },
      { t: "Context-dependent understanding (QA, inference)", go: ["bert", "attn"] },
      { t: "Names, references, relations", go: ["ner", "coref", "relext"] },
      { t: "Themes across many documents", go: ["lda", "bertopic", "textrank"] },
      { t: "Grounded answers from documents", go: ["rag"] } ] },
    evaltype: { q: "What are you judging?", opts: [
      { t: "A classifier, false positives costly", go: ["precision"] },
      { t: "A classifier, false negatives costly", go: ["recall"] },
      { t: "A classifier, both matter", go: ["fmeasure"] },
      { t: "Whether a difference in accuracy is real", go: ["signif"] },
      { t: "Training looks great, testing doesn't", go: ["overfit", "pruning"] },
      { t: "A clustering without labels", go: ["validity", "silhouette", "cohesep"] },
      { t: "Association rules", go: ["lift", "confidence"] } ] }
  }
};
})();
