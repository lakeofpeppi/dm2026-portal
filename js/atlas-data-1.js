/* data mining atlas: content part 1 (areas, data foundations, preprocessing, similarity and exploration).
   every node points back to the lecture page and slide numbers it comes from.
   writing conventions inside the text fields:
   [i] = my interpretation, not stated on the slides
   [ns] = not specified in the course materials */
DM.atlas = { areas: [], nodes: [], edges: [], exam: [], scenarios: [], guide: null };
(function () {
const A = DM.atlas;
const N = o => A.nodes.push(o);
const E = (from, to, type, why) => A.edges.push({ from, to, type, why });

/* ---------- the seven areas. order and grouping follow slide 108 (Sessions 5–7) and slide 8 (Sessions 1–2) ---------- */
A.areas = [
  { id: "found", n: "Data foundations", lec: ["l1a"], src: "Sessions 1–2, slides 2–34", d: "What data mining is, the KDD process, attribute and data set types, and data quality." },
  { id: "prep", n: "Data preprocessing", lec: ["l1a"], src: "Sessions 1–2, slides 35–49", d: "The seven techniques listed on slide 36 that turn raw data into data a mining method can use." },
  { id: "sim", n: "Similarity, density and exploration", lec: ["l1b"], src: "Sessions 1–2, slides 50–87", d: "How to measure how alike two objects are, what density means, and how to look at data before mining it." },
  { id: "cls", n: "Classification", lec: ["l2", "l3"], src: "Sessions 3–4", d: "Supervised learning: learn from labelled records, predict the class of new ones, and evaluate how well that works." },
  { id: "text", n: "Text mining and language models", lec: ["l4", "l5", "l6"], src: "Sessions 5–7", d: "Turning text into something mining methods can use (NLP, representations), language models, and text-specific mining tasks." },
  { id: "clu", n: "Clustering", lec: ["l7", "l8"], src: "Sessions 8–9", d: "Unsupervised learning: group objects without labels, judge the groups, and find outliers." },
  { id: "assoc", n: "Association rules", lec: ["l9"], src: "Session 10", d: "Find items that occur together in transactions and decide which of those rules are interesting." }
];

/* ======================= AREA: DATA FOUNDATIONS ======================= */
N({ id: "found", n: "Data foundations", a: "found", k: "area", l: "l1a", s: "what", sl: "Sessions 1–2, slides 2–34",
  d: "Everything you need to know about the data itself before choosing any mining method.",
  why: "Every later decision (which similarity measure, which preprocessing step, which algorithm) depends on what kind of data you have and how clean it is. The slides call data \"the most important part in the whole process\" (KDD slide)." });

N({ id: "dm", n: "Data mining", a: "found", k: "concept", p: "found", l: "l1a", s: "what", sl: "Sessions 1–2, slides 2–5",
  d: "The search for useful, unexpected patterns (\"pearls of wisdom\") in data too large for a person to read.",
  why: "Data is too big (enormity), has too many attributes (high dimensionality) and is heterogeneous and distributed, so traditional analysis fails. Data mining grew from statistics, machine learning / AI, pattern recognition and databases (slide 3).",
  io: { in: "Large data sets (numerical, categorical, relational; text after NLP preprocessing).", out: "Patterns: classifiers, clusters, association rules (slide 108, Sessions 5–7)." },
  how: { idea: "Data mining is only the middle step of the KDD process; it is preceded by preprocessing and followed by pattern evaluation.", steps: ["Pick the mining function that matches the goal (classification, clustering, association rules).", "Search for patterns of interest.", "Evaluate and present the patterns."] },
  use: ["Whenever the data is too large or too high-dimensional for manual analysis and you are looking for patterns you did not already know."],
  clue: ["\"pearls of wisdom\"", "patterns in large data", "Netflix / Amazon recommendations (slide 6)"],
  trap: ["Data mining is not the whole KDD process: it is one step inside it."],
  conf: [["kdd", "KDD is the full pipeline; data mining is only its middle step."]] });

N({ id: "kdd", n: "KDD process", a: "found", k: "concept", p: "found", l: "l1a", s: "kdd", sl: "Sessions 1–2, slides 7–9",
  d: "Knowledge Discovery in Databases: the whole pipeline from raw databases to evaluated knowledge, with data mining as one step.",
  why: "Mining raw data directly gives garbage. KDD makes you clean, select and transform first, then evaluate what you found. The dotted arrows on slide 8 show it is iterative: you go back and repeat steps.",
  io: { in: "Databases / data warehouse.", out: "Evaluated, presented patterns (knowledge)." },
  how: { idea: "Pre-processing → data mining → evaluation, repeated as needed.", steps: [
    "Pre-processing: learn the application domain; create a target data set (selection); clean and preprocess; reduce and transform.",
    "Data mining: choose the mining function; search for patterns of interest.",
    "Evaluation: evaluate and present patterns; visualize; remove redundant patterns."] },
  use: ["As the overall frame for any project question: \"what would you do with this dataset?\" answers usually follow these steps."],
  clue: ["\"process\", \"pipeline\", \"steps from raw data to knowledge\", \"data warehouse\", \"task-relevant data\""],
  trap: ["Thinking KDD is linear: slide 8's dotted arrows show it loops back.", "Equating KDD with data mining."],
  just: "Name the step the question is about (cleaning, selection, transformation, mining, evaluation) and say what goes wrong if it is skipped.",
  ex: ["1.1", "1.2"] });

N({ id: "attr", n: "Attribute types", a: "found", k: "family", p: "found", l: "l1a", s: "attr", sl: "Sessions 1–2, slides 11–16",
  d: "The four types of attributes (nominal, ordinal, interval, ratio), defined by which operations make sense on their values.",
  why: "The type decides which statistics, similarity measures and transformations are valid. Averaging zip codes or saying 20°C is twice as hot as 10°C are type errors.",
  how: { idea: "Ask which operations make sense, not whether the value looks numeric.", steps: [
    "Nominal: = ≠ only (zip code, political preference, genre).",
    "Ordinal: adds < > (medals, level of agreement).",
    "Interval: adds + − (°C / °F, dates). No true zero.",
    "Ratio: adds × ÷ (speed, number of days, money). True zero."] },
  clue: ["\"specify the type of each attribute\"", "\"what operations are meaningful\""],
  trap: ["Zip code is nominal although it is a number.", "Temperature in °C is interval, not ratio (no true zero).", "Ratings (1–5 stars) are ordinal: ordered, but the gaps are not guaranteed equal."],
  just: "For each attribute, name the strongest operation that is meaningful and map it to the type.",
  ex: ["1.1"] });
N({ id: "nominal", n: "Nominal attribute", a: "found", k: "concept", p: "attr", l: "l1a", s: "attr", sl: "Sessions 1–2, slide 13",
  d: "Values are just names or labels; only equal / not equal makes sense.", how: { ex: "Zip code, political preference, genre, user name, product name, free-text summary [i]." },
  use: ["Summarize with frequency and mode [i: from the analysis table in the portal]."], trap: ["A numeric-looking code (zip code, ID) is still nominal."], ex: ["1.1"] });
N({ id: "ordinal", n: "Ordinal attribute", a: "found", k: "concept", p: "attr", l: "l1a", s: "attr", sl: "Sessions 1–2, slide 14",
  d: "Values have a meaningful order, but the differences between them are not measured amounts.", how: { ex: "Medals (gold > silver > bronze), level of agreement, star ratings, sentiment Negative < Neutral < Positive, membership plans after discretization." },
  trap: ["Do not compute a mean of ordinal codes as if the gaps were equal [i]."], ex: ["1.1"] });
N({ id: "interval", n: "Interval attribute", a: "found", k: "concept", p: "attr", l: "l1a", s: "attr", sl: "Sessions 1–2, slide 15",
  d: "Differences are meaningful, but there is no true zero, so ratios are not.", how: { ex: "Temperature in °C or °F; calendar dates. 20 − 10 = 10 degrees is meaningful, but 20°C is not twice as hot as 10°C." } });
N({ id: "ratio", n: "Ratio attribute", a: "found", k: "concept", p: "attr", l: "l1a", s: "attr", sl: "Sessions 1–2, slide 16",
  d: "Numeric values with a true zero, so both differences and ratios are meaningful.", how: { ex: "Speed, number of days, money spent ($200 is twice $100)." }, ex: ["1.1"] });

N({ id: "dsets", n: "Types of data sets", a: "found", k: "family", p: "found", l: "l1a", s: "sets", sl: "Sessions 1–2, slides 17–27",
  d: "How the records are organized: data matrix, document data, transaction data, graph, ordered and multimodal data.",
  why: "The data set type points to the method: transaction data → association rules; document data → text representations and cosine/Jaccard; data matrix → distance-based methods [i].",
  how: { steps: ["Characteristics to check (slide 18): dimensionality, sparsity, resolution.", "Big data's 4 Vs (slide 27): volume, velocity, variety, veracity."] },
  clue: ["\"each record is a set of items\" → transaction data", "\"each document is a term vector\" → document data"] });
N({ id: "dmatrix", n: "Data matrix", a: "found", k: "concept", p: "dsets", l: "l1a", s: "sets", sl: "Sessions 1–2, slide 20",
  d: "Every object has the same fixed set of numeric attributes, so each object is a point in n-dimensional space (an m × n matrix).",
  use: ["Distance-based methods (Euclidean, K-means, kNN) need this form [i]."] });
N({ id: "docdata", n: "Document data", a: "found", k: "concept", p: "dsets", l: "l1a", s: "sets", sl: "Sessions 1–2, slide 21",
  d: "Each document is a term vector: one column per term, the value is how often the term occurs. Most values are zero (sparse).",
  use: ["Compare documents with cosine similarity or Jaccard, not SMC, because shared zeros mean nothing."], conf: [["bow", "Document data is the data set type; the vector space model (bag of words) is the text-mining representation that produces it."]] });
N({ id: "transdata", n: "Transaction data", a: "found", k: "concept", p: "dsets", l: "l1a", s: "sets", sl: "Sessions 1–2, slide 22",
  d: "Each record is a set of items, e.g. {Bread, Coke, Milk}.", use: ["The input format for association rule mining (Session 10)."], ex: ["6"] });
N({ id: "graphdata", n: "Graph and ordered data", a: "found", k: "concept", p: "dsets", l: "l1a", s: "sets", sl: "Sessions 1–2, slides 23–24",
  d: "Graph data: nodes and links (WWW, molecules). Ordered data: the order matters (spatial, temporal, sequential, genetic sequences).",
  use: ["Graph data is what GNNs (GCN, GraphSAGE, GAT) learn from (Sessions 5–7, slide 130) [i: the link is mine]."] });
N({ id: "multimodal", n: "Multimodal data", a: "found", k: "concept", p: "dsets", l: "l1a", s: "sets", sl: "Sessions 1–2, slide 25",
  d: "Text, images, audio, video and sensor data projected into one joint embedding space (a dog photo lands near the text \"a sleeping dog\")." });

N({ id: "quality", n: "Data quality", a: "found", k: "family", p: "found", l: "l1a", s: "quality", sl: "Sessions 1–2, slides 28–34",
  d: "Problems in real data: noise, outliers, missing values and duplicate data.",
  why: "Low-quality data produces misleading patterns; poor data quality is a cause of overfitting (noise) and of wrong cluster centres (outliers).",
  clue: ["\"identify the outliers\"", "\"missing\", \"duplicate\", \"noisy\""], ex: ["1.2"] });
N({ id: "noise", n: "Noise", a: "found", k: "concept", p: "quality", l: "l1a", s: "quality", sl: "Sessions 1–2, slide 30",
  d: "Modification of original values (distorted phone voice, TV snow). Not wanted: remove or reduce it.",
  conf: [["outlier", "Noise is an error in the values; an outlier is a real object that is very different from the rest, and is sometimes exactly what you want (fraud)."]],
  trap: ["Calling every extreme value noise. A troll review unrelated to the product is closer to noise; a big-spending customer is an outlier [i]."], ex: ["1.2"] });
N({ id: "outlier", n: "Outlier", a: "found", k: "concept", p: "quality", l: "l1a", s: "quality", sl: "Sessions 1–2, slide 31; Sessions 8–9, slides 62–63",
  d: "An object considerably different from most other objects (Michael Jordan among average players). Sometimes the goal of the analysis (fraud detection).",
  why: "Outliers distort the mean, the variance, K-means centroids and MIN-linkage clusters. In fraud or medical analysis they are the thing you are looking for.",
  how: { steps: ["Look per feature: an object can be an outlier on one attribute and normal on others.", "Justify with numbers: compare with the rest, the median, or the boxplot fences [i: the 1.5 × IQR fence rule is my addition, not on the slides]."] },
  use: ["Outlier analysis methods: Grubbs' test, likelihood approach, distance-based approaches (Sessions 8–9, slides 62–71)."],
  trap: ["The mean, range and standard deviation are sensitive to outliers; the median is not."],
  ex: ["1.2", "4.1"] });
N({ id: "missing", n: "Missing values", a: "found", k: "concept", p: "quality", l: "l1a", s: "quality", sl: "Sessions 1–2, slide 32",
  d: "Values that were not collected (people decline to give their age) or do not apply (income for a child).",
  how: { steps: ["Eliminate the data objects.", "Estimate the missing values.", "Ignore the missing value during analysis.", "Replace with all possible values, weighted by their probabilities."] } });
N({ id: "duplicate", n: "Duplicate data", a: "found", k: "concept", p: "quality", l: "l1a", s: "quality", sl: "Sessions 1–2, slides 33–34",
  d: "The same object recorded more than once (one person, several emails), a major issue when merging sources. Handling it is data cleaning.",
  why: "Duplicates create a fake majority (網軍) that sways counts and conclusions." });

/* ======================= AREA: PREPROCESSING ======================= */
N({ id: "prep", n: "Data preprocessing", a: "prep", k: "area", l: "l1a", s: "prep", sl: "Sessions 1–2, slides 35–49",
  d: "The seven techniques on slide 36: aggregation, sampling, dimensionality reduction, feature subset selection, feature creation, discretization and binarization, attribute transformation.",
  why: "Mining methods need data in a particular shape and quality: the right number of attributes, comparable scales, categorical or numeric types. Preprocessing is the pre-processing stage of KDD.",
  use: ["Before any distance-based method (scales), before decision trees (categorical attributes), before mining huge data (sampling, aggregation)."],
  clue: ["\"how can this be achieved with data transformation?\"", "\"too many attributes\"", "\"different scales\""], ex: ["1.1"] });
N({ id: "aggregation", n: "Aggregation", a: "prep", k: "technique", p: "prep", l: "l1a", s: "prep", sl: "Sessions 1–2, slide 37",
  d: "Combine two or more attributes (or objects) into a single one.",
  why: "Data reduction (fewer rows), change of scale (city → country), more stable data (aggregated data has less variability).",
  how: { ex: "Every single purchase as a row → total sales per city per month [i: example mine]." },
  use: ["Too many records; you only care about a coarser scale; daily values fluctuate too much."],
  clue: ["combine", "summarize", "per region / per month"], conf: [["dimred", "Aggregation combines rows or attributes into totals; dimensionality reduction builds new axes that keep the variance."]] });
N({ id: "sampling", n: "Sampling", a: "prep", k: "technique", p: "prep", l: "l1a", s: "prep", sl: "Sessions 1–2, slides 38–41",
  d: "Use a subset of the data, because processing or obtaining all of it is too expensive.",
  why: "Speed. Key principle: the sample must be representative (it has approximately the same property of interest as the original data). Sample size matters: on slide 40, with 10 groups, 20 samples contain all groups only about 20% of the time.",
  use: ["Data too large to process; expensive to collect."],
  trap: ["A sample that is not representative gives wrong conclusions; this is also CLARA's weakness (Sessions 8–9, slide 27)."],
  conf: [["pam", "CLARA is K-medoids (PAM) run on samples, so it inherits sampling's representativeness problem."]] });
N({ id: "curse", n: "Curse of dimensionality", a: "prep", k: "concept", p: "prep", l: "l1a", s: "prep", sl: "Sessions 1–2, slide 42",
  d: "As the number of dimensions grows, data becomes sparse and distance and density lose their meaning.",
  how: { idea: "Slide 42's experiment: 500 random points; log10((max − min distance) / min distance) drops toward 0 as dimensions grow: the farthest and nearest pairs become almost equally far." },
  why: "Explains why distance-based methods (kNN, K-means, DBSCAN) struggle in high dimensions, why bag of words has a problem, and why SNN sparsifies.",
  clue: ["\"hundreds of attributes\"", "\"distances become meaningless\""],
  conf: [["dsets", "Sparsity (mostly zeros) is a data set characteristic (slide 18); the curse is what happens to distances as dimensions grow."]] });
N({ id: "dimred", n: "Dimensionality reduction", a: "prep", k: "technique", p: "prep", l: "l1a", s: "prep", sl: "Sessions 1–2, slides 43–45",
  d: "Map many attributes to a few new ones that keep most of the information (PCA, SVD).",
  why: "Avoid the curse of dimensionality; reduce time and memory; allow visualization; remove irrelevant features and noise.",
  how: { steps: ["PCA: find a projection capturing the most variation; the new axes are the eigenvectors of the covariance matrix.", "SVD: M = UΣVᵀ; keep the top k singular components."] },
  use: ["Too many attributes; you need to visualize; distances are losing meaning."],
  avoid: ["When you must keep the original, interpretable attributes: the new axes are combinations (slide 45 warns \"Careful!!!\")."],
  conf: [["fss", "Subset selection keeps some original columns; dimensionality reduction creates new combined columns."]] });
N({ id: "fss", n: "Feature subset selection", a: "prep", k: "technique", p: "prep", l: "l1a", s: "prep", sl: "Sessions 1–2, slide 46",
  d: "Keep only the useful original attributes; drop redundant ones (price vs sales tax) and irrelevant ones (student ID for GPA).",
  use: ["Some attributes duplicate others or have nothing to do with the target.", "Choosing classification features (mock exam 1.4) [i]."],
  conf: [["dimred", "Selection keeps original attributes; reduction builds new ones."], ["infogain", "Information gain is a way to judge how useful an attribute is for classification [i]."]], ex: ["1.4"] });
N({ id: "fcreate", n: "Feature creation", a: "prep", k: "technique", p: "prep", l: "l1a", s: "prep", sl: "Sessions 1–2, slides 47–48",
  d: "Build new, more informative attributes: feature extraction (domain-specific), mapping data to a new space (Fourier, wavelet), feature construction (combining features).",
  how: { ex: "Slide 48: two sine waves buried in noise become two clear peaks in the frequency view." },
  use: ["The raw data hides the pattern (sound waves, images, text)."] });
N({ id: "discretize", n: "Discretization and binarization", a: "prep", k: "technique", p: "prep", l: "l1a", s: "prep", sl: "Sessions 1–2, slide 36; Session 10, slides 65–66",
  d: "Discretization turns a continuous attribute into ordered categories (bins). Binarization turns categories into 0/1 columns.",
  why: "Decision tree induction expects categorical attributes (continuous ones are discretized in advance, Sessions 3–4 slide 13). Quantitative association rules need intervals. One-hot encoding avoids the false order of integer codes (Lab 1 Q10).",
  how: { steps: ["Choose bin boundaries (e.g. spending < $150, $150–300, …).", "Replace each value by its bin. Type changes ratio → ordinal."], ex: "Mock exam 1.1: DMexpress membership plans from total money spent [i: worked in the portal]." },
  use: ["You need groups/tiers/levels from a number.", "An algorithm needs categorical inputs."],
  avoid: ["Bins too small → not enough support; too large → not enough confidence (association rules, Session 10 slide 65)."],
  conf: [["attrtrans", "Discretization makes the attribute categorical; attribute transformation keeps it numeric and rescales it."]],
  clue: ["plans", "tiers", "levels", "ranges", "bins", "one-hot"], ex: ["1.1"] });
N({ id: "attrtrans", n: "Attribute transformation", a: "prep", k: "technique", p: "prep", l: "l1a", s: "prep", sl: "Sessions 1–2, slide 49",
  d: "Apply one function to every value of an attribute: xᵏ, log x, eˣ, |x|, standardization, normalization.",
  why: "Attributes on different scales distort distances: a large-valued attribute dominates Euclidean distance.",
  how: { math: "z = (x − mean) / std (standardization)", ex: "Reviewer A (70, 80, 90) vs reviewer C (20, 60, 100): A's 90 and C's 100 both have z = 1.22, equally good [portal worked example]." },
  use: ["Before Euclidean / Minkowski distance when scales differ; skewed values (log)."],
  conf: [["discretize", "Transformation keeps numbers; discretization makes categories."]] });

/* ======================= AREA: SIMILARITY, DENSITY, EXPLORATION ======================= */
N({ id: "sim", n: "Similarity, density and exploration", a: "sim", k: "area", l: "l1b", s: "simdis", sl: "Sessions 1–2, slides 50–87",
  d: "Measures of how alike objects are, the notion of density, and first looks at data (summary statistics, visualization).",
  why: "kNN, K-means, hierarchical clustering, DBSCAN, cluster validity and document retrieval all run on a similarity or distance measure. Choosing the wrong measure gives the wrong neighbours and the wrong clusters." });
N({ id: "simdis", n: "Similarity and dissimilarity", a: "sim", k: "concept", p: "sim", l: "l1b", s: "simdis", sl: "Sessions 1–2, slides 50–51, 56–57",
  d: "Similarity: higher when more alike, often in [0, 1]. Dissimilarity (distance): lower when more alike, minimum 0.",
  how: { steps: ["A distance that meets positive definiteness, symmetry and the triangle inequality is a metric.", "Similarity properties: s(p, q) = 1 only if p = q; s(p, q) = s(q, p). (No triangle rule for similarity.)"] },
  trap: ["Confusing which property the question is missing: positive definiteness + symmetry + triangle inequality = metric."] });
N({ id: "euclid", n: "Euclidean distance", a: "sim", k: "measure", p: "sim", l: "l1b", s: "euclid", sl: "Sessions 1–2, slide 52",
  d: "Straight-line distance: √(Σ (pₖ − qₖ)²). Minkowski with r = 2.",
  io: { in: "Two objects with the same numeric attributes (data matrix).", out: "A non-negative distance; 0 = identical." },
  how: { math: "dist(p, q) = √( Σₖ (pₖ − qₖ)² )", ex: "p = (0, 2), q = (3, 6): √(9 + 16) = 5." },
  use: ["Numeric attributes on comparable scales; the default closeness for K-means and kNN."],
  avoid: ["Different scales (standardize first, slide 52).", "Correlated attributes (Mahalanobis).", "Sparse documents (cosine / Jaccard).", "Very high dimensions (curse)."],
  conf: [["minkowski", "Euclidean is the r = 2 case of Minkowski."], ["mahal", "Mahalanobis is Euclidean after accounting for the data's covariance."]] });
N({ id: "minkowski", n: "Minkowski distance", a: "sim", k: "measure", p: "sim", l: "l1b", s: "euclid", sl: "Sessions 1–2, slides 53–54",
  d: "A family of distances with parameter r: (Σ |pₖ − qₖ|ʳ)^(1/r). r = 1 Manhattan, r = 2 Euclidean, r → ∞ supremum (largest single difference).",
  how: { math: "dist(p, q) = ( Σₖ |pₖ − qₖ|ʳ )^(1/r)", ex: "Slide 54: differences 1, 2, 3, 4, 5 → r=1: 15, r=2: 7.416, r=∞: 5. The value shrinks toward the largest difference as r grows." },
  trap: ["Minkowski is not a separate distance: it is the master formula; name r."], conf: [["euclid", "r = 2."], ["mahal", "Minkowski looks only at the two points; Mahalanobis also uses the whole data's covariance."]] });
N({ id: "mahal", n: "Mahalanobis distance", a: "sim", k: "measure", p: "sim", l: "l1b", s: "maha", sl: "Sessions 1–2, slide 55",
  d: "Distance that accounts for correlation between attributes: √((x − y)ᵀ S⁻¹ (x − y)), S = covariance matrix of the data.",
  why: "Euclidean treats all dimensions equally and ignores correlation. Along the direction the data spreads, a step counts as small; against it, the same step counts as far.",
  how: { idea: "Transform the variables so the covariance becomes 1, then use Euclidean distance (slide 55).", ex: "S = [[1, 0.8], [0.8, 1]]: offset (1, 1) → 1.054; offset (1, −1) → 3.162; both Euclidean 1.414 [portal calculation]." },
  use: ["Correlated attributes; deciding whether a point is unusual given the data's shape."],
  conf: [["minkowski", "Minkowski: only the two points. Mahalanobis: the points plus the whole data's covariance."]] });
N({ id: "smc", n: "Simple matching coefficient (SMC)", a: "sim", k: "measure", p: "sim", l: "l1b", s: "binary", sl: "Sessions 1–2, slide 58",
  d: "For binary vectors: (M₁₁ + M₀₀) / (all four counts). Counts both 1–1 and 0–0 matches as agreement.",
  use: ["Symmetric binary attributes, where 0 and 1 are equally informative [i]."], avoid: ["Sparse, asymmetric data (shopping baskets, documents): shared zeros inflate it."],
  how: { ex: "p = 1000000000, q = 0000001001: SMC = 7/10 = 0.7 although they share no item." }, conf: [["jaccard", "Jaccard ignores 0–0 matches."]] });
N({ id: "jaccard", n: "Jaccard coefficient", a: "sim", k: "measure", p: "sim", l: "l1b", s: "binary", sl: "Sessions 1–2, slide 58",
  d: "For binary vectors: M₁₁ / (M₀₁ + M₁₀ + M₁₁). Only looks at items present in at least one of the two.",
  how: { math: "J = M₁₁ / (M₀₁ + M₁₀ + M₁₁)", ex: "Mock exam 1.3: jogging-shoe summaries J = 3/7 ≈ 0.43 vs FitBit summaries 2/9 ≈ 0.22 [portal worked answer]." },
  use: ["Sparse, asymmetric data where 0–0 matches mean nothing: baskets, word sets."],
  avoid: ["When synonyms matter: it only matches exact words (\"hurt\" vs \"uncomfortable\") [i]."],
  conf: [["smc", "SMC counts 0–0 matches; Jaccard does not."], ["cosine", "Cosine uses counts/weights and angle; Jaccard uses set overlap."]], ex: ["1.3"] });
N({ id: "cosine", n: "Cosine similarity", a: "sim", k: "measure", p: "sim", l: "l1b", s: "cosine", sl: "Sessions 1–2, slide 59",
  d: "cos(d₁, d₂) = (d₁ · d₂) / (‖d₁‖ ‖d₂‖): the angle between two vectors, ignoring their length.",
  io: { in: "Two vectors, typically document term vectors (counts or TF-IDF).", out: "A value in [0, 1] for non-negative vectors: 1 = same direction." },
  how: { ex: "Slide 59: d₁ · d₂ = 5, ‖d₁‖ = 6.481, ‖d₂‖ = 2.449 → 0.315 (the slide's 2.245 is a typo)." },
  use: ["Document data; a long and a short document on the same topic should score high.", "Comparing TF-IDF or embedding vectors (retrieval, RAG) [i]."],
  conf: [["jaccard", "Jaccard: set overlap of present items; cosine: angle between weighted vectors."], ["corr", "Correlation is cosine on mean-centred, standardized vectors [i]."]], ex: ["1.3"] });
N({ id: "corr", n: "Correlation (between objects)", a: "sim", k: "measure", p: "sim", l: "l1b", s: "corr", sl: "Sessions 1–2, slides 60–61",
  d: "Measures the linear relationship: standardize each object, then take the dot product (÷ n). Range −1 to 1.",
  how: { ex: "x = (1, 2, 3, 4), y = (2, 4, 5, 9) → 0.965 [portal calculation]." },
  trap: ["0 means no linear relationship, not no relationship."], conf: [["assoccorr", "Session 10's Corr(A, B) is a different measure for itemsets (1 = independent)."]] });
N({ id: "wsim", n: "Weighted similarity", a: "sim", k: "measure", p: "sim", l: "l1b", s: "corr", sl: "Sessions 1–2, slide 62",
  d: "Combine per-attribute similarities with weights wₖ between 0 and 1 that sum to 1, when attributes should not count equally." });
N({ id: "density", n: "Density", a: "sim", k: "concept", p: "sim", l: "l1b", s: "density", sl: "Sessions 1–2, slides 63–65",
  d: "How packed the points are around a location. Euclidean density: cell-based (points per grid cell) or center-based (points within a radius of a point).",
  why: "Center-based density is the definition DBSCAN uses; density-based clustering and outlier detection need it.",
  conf: [["snn", "SNN density counts shared neighbours instead of raw distance."]] });
N({ id: "explore", n: "Data exploration and summary statistics", a: "sim", k: "family", p: "sim", l: "l1b", s: "explore", sl: "Sessions 1–2, slides 66–73",
  d: "A preliminary look at the data to choose tools and use humans' ability to see patterns. Summary statistics: frequency and mode, percentiles, mean and median, range and variance.",
  how: { steps: ["Frequency and mode for categorical data.", "Percentile xₚ: p% of values are less than xₚ.", "Mean is sensitive to outliers → median or trimmed mean.", "Range and variance/standard deviation measure spread (also outlier-sensitive)."] },
  trap: ["The median is less sensitive to outliers than the mean (quiz)."], ex: ["1.2", "1.4"] });
N({ id: "boxplot", n: "Box plot", a: "sim", k: "technique", p: "sim", l: "l1b", s: "viz", sl: "Sessions 1–2, slide 79",
  d: "Shows a distribution with percentiles: the box spans the middle 50% (25th–75th), whiskers show the range, plus outliers.",
  how: { steps: ["High box → values are high.", "Short box → values agree (consistent).", "Long whiskers → wide range.", "Missing whisker → the box edge is the min or max."] },
  use: ["Comparing distributions side by side (mock exam 1.4: which purchase factors are consistently important).", "Spotting outliers (Lab 1 text_length)."],
  ex: ["1.4", "1.2"] });
N({ id: "viz", n: "Visualization", a: "sim", k: "technique", p: "sim", l: "l1b", s: "viz", sl: "Sessions 1–2, slides 74–87",
  d: "Converting data into a visual or tabular format: representation, arrangement, selection. Histograms, box plots, scatter plots, contour plots, matrix plots, parallel coordinates, star plots, Chernoff faces.",
  how: { steps: ["Histogram: distribution of one variable in bins (shape depends on number of bins).", "Scatter plot: relationship of attribute pairs.", "Parallel coordinates: high-dimensional data; axis order matters."] },
  ex: ["1.1"] });

/* ---------- cross-links for this part ---------- */
E("kdd", "prep", "contains", "Preprocessing is the first stage of the KDD process (slide 8: cleaning, selection, transformation).");
E("kdd", "dm", "contains", "Data mining is the middle step of KDD, after preprocessing and before pattern evaluation.");
E("quality", "prep", "motivates", "Noise, missing values and duplicates are why data must be cleaned before mining.");
E("attr", "discretize", "constrains", "Discretization changes the attribute type (ratio → ordinal); the type determines which operations remain valid.");
E("curse", "dimred", "motivates", "Dimensionality reduction is listed as the way to avoid the curse of dimensionality (slide 43).");
E("attrtrans", "euclid", "prerequisite for", "Slide 52: standardize when scales differ before computing Euclidean distance.");
E("euclid", "minkowski", "is a type of", "Euclidean is Minkowski with r = 2.");
E("minkowski", "mahal", "compared with", "Minkowski uses only the two points; Mahalanobis also uses the covariance of the whole data.");
E("smc", "jaccard", "alternative to", "Both are for binary vectors; Jaccard drops 0–0 matches, so it suits sparse, asymmetric data.");
E("jaccard", "cosine", "alternative to", "Both suit sparse document-like data; Jaccard uses set overlap, cosine uses the angle between weighted vectors.");
E("docdata", "cosine", "measured by", "Document vectors are compared with cosine similarity (slide 59).");
E("transdata", "jaccard", "measured by", "Baskets are sparse and asymmetric: use Jaccard, not SMC (slide 58) [i: link stated via the asymmetric-data rule].");
E("outlier", "explore", "detected with", "Mean, range and variance react to outliers; box plots show them.");
E("boxplot", "explore", "visualizes", "A box plot draws the percentiles (summary statistics) of one attribute.");
E("outlier", "noise", "compared with", "Noise is an error to remove; an outlier is a real but unusual object, sometimes the target.");
E("dimred", "fss", "alternative to", "Both reduce attributes: selection keeps originals, reduction builds new combined axes.");
E("sampling", "aggregation", "alternative to", "Both reduce data size: sampling keeps a representative subset; aggregation combines records into totals.");
})();
