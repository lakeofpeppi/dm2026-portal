/* dm2026 portal content, part a: course info + lectures 1A, 1B, 2
   tags: <span class="tag add">my addition</span> = not on the slides
         <span class="tag quiz">Quiz</span> = ntu cool quiz, <span class="tag lab">Lab</span> = lab 1/2 */
window.DM = window.DM || {};
DM.course = {
  name: "Data Mining",
  code: "DM2026",
  full: "Data Mining: Concepts, Techniques, and Applications (資料探勘與應用)",
  prof: "Prof. Yi-Shin Chen, NTHU",
  exam: "Final exam: all 10 sessions, one paper cheat sheet allowed, question format not announced.",
  style: [
    "Mostly conceptual: why, which-apply, comparisons. Few calculations so far (Bayes notation, significance test).",
    "Select-all with partial credit: wrong ticks cost points. Keys accept every reasonably true option and reject absolute words (always, only, automatically, inherent).",
    "Figure reading: K-means failure plots, overfitting curve, Mahalanobis scatter, DBSCAN density plots.",
    "Likelihood scales (highly likely ... never). Never = contradicts the algorithm's definition.",
    "Life-philosophy questions that map a quote to a technique.",
    "Firm view on LLMs: abilities come from data, scale and compute, not understanding."
  ]
};
DM.lectures = [];

/* ---------------- 1A ---------------- */
DM.lectures.push({
  id: "l1a", code: "1A", sessions: "Sessions 1–2 · part 1", group: "Introduction and Data",
  title: "Data, data quality and preprocessing", taught: true,
  summary: "What data mining is, the KDD process, attribute types, data set types, data quality problems and the seven preprocessing techniques.",
  sections: [
{ id: "what", title: "What data mining is", html: `
<p>Data mining is the search for useful, <b>unexpected patterns</b> ("pearls of wisdom") in data too large for a person to read. Example <span class="tag add">my addition</span>: across 10 million receipts, people who buy diapers on Friday evening often buy beer too.</p>
<p>It grew out of <b>statistics, machine learning and AI, pattern recognition, and databases / data warehousing</b>.</p>
<table><thead><tr><th>Why older methods fail</th><th>Meaning</th></tr></thead><tbody>
<tr><td>Enormity of data</td><td>Too much to process the traditional way</td></tr>
<tr><td>High dimensionality</td><td>Hundreds or thousands of attributes per object</td></tr>
<tr><td>Heterogeneous, distributed data</td><td>Different formats, stored in different places</td></tr></tbody></table>
<table><thead><tr><th>Field</th><th>Focus</th></tr></thead><tbody>
<tr><td>Data mining</td><td>Pattern discovery in large datasets</td></tr>
<tr><td>Data science</td><td>End-to-end analysis: cleaning, analyzing, visualizing</td></tr>
<tr><td>Machine learning</td><td>Algorithm development for learning from data</td></tr>
<tr><td>Artificial intelligence</td><td>Mimicking human intelligence in machines</td></tr></tbody></table>
<p><b>Recommendation systems</b> (slide 6): 2/3 of movies watched on Netflix are recommended; 35% of Amazon sales come from recommendations. Providers gain trust, loyalty, promotion opportunities and sales; customers discover new items and narrow their choices.</p>`},
{ id: "kdd", title: "The KDD process", html: `
<p>KDD = Knowledge Discovery in Databases. Data mining is only the middle step.</p>
<ol><li><b>Pre-processing:</b> learn the application domain; create a target data set (data selection); clean and preprocess; reduce and transform.</li>
<li><b>Data mining:</b> choose the mining function; search for patterns of interest.</li>
<li><b>Evaluation:</b> evaluate and present patterns; visualize; transform; remove redundant patterns.</li></ol>
<figure><img src="img/kdd.jpg" alt="KDD process diagram" loading="lazy"><figcaption>Slide 8: databases → cleaning and integration → data warehouse → selection → task-relevant data → data mining → pattern evaluation. The dotted arrows going back show KDD is iterative.</figcaption></figure>
<p>Analogy <span class="tag add">my addition</span>: pre-processing is washing and chopping, mining is cooking, evaluation is tasting and plating. The slides call data "the most important part in the whole process".</p>
<p><b>What humans must cultivate</b> (slide 9): <b>intuition</b> (from messy data, mistakes, debugging), <b>judgment and care</b> (ask why, who is affected, what is missing), <b>experiential knowing / qualia</b> (knowledge can be taught; judgment and taste must be experienced).</p>`},
{ id: "attr", title: "Objects, attributes and the four attribute types", html: `
<p>Data = a collection of <b>objects</b> and their <b>attributes</b>. Rows are objects, columns are attributes.</p>
<ul><li>Attribute = variable, field, characteristic, feature.</li><li>Object = record, point, case, sample, entity, instance.</li></ul>
<table><thead><tr><th>Type</th><th>Valid operations</th><th>Slide examples</th><th>True zero</th></tr></thead><tbody>
<tr><td><b>Nominal</b></td><td>= ≠</td><td>Zip code, political preference, genre</td><td>No</td></tr>
<tr><td><b>Ordinal</b></td><td>= ≠ &lt; &gt;</td><td>Medal, level of agreement</td><td>No</td></tr>
<tr><td><b>Interval</b></td><td>= ≠ &lt; &gt; + −</td><td>Temperature in °C/°F, dates</td><td>No</td></tr>
<tr><td><b>Ratio</b></td><td>= ≠ &lt; &gt; + − × ÷</td><td>Speed, number of days</td><td>Yes</td></tr></tbody></table>
<figure><img src="img/attr_types.jpg" alt="Blank attribute types chart from slide 12" loading="lazy"><figcaption>Slide 12 is blank (filled in class). Practice: tick which rows each type allows. Nominal: row 1. Ordinal: rows 1–2. Interval: rows 1–3. Ratio: all four, with true zero.</figcaption></figure>
<ul><li><b>Zip code is nominal</b> although it is a number: adding or ordering zip codes means nothing. Ask which operations make sense, not whether it looks numeric.</li>
<li><b>Medals are ordinal:</b> Gold &gt; Silver &gt; Bronze, but the gaps are not measured amounts.</li>
<li><b>°C is interval:</b> 20 − 10 = 10 degrees is meaningful, but 0°C is not "no temperature", so 20°C is not twice as hot as 10°C. Dates work the same way.</li>
<li><b>Speed is ratio:</b> 0 km/h is a true absence, so 100 km/h is twice 50 km/h.</li>
<li>Nominal + ordinal = categorical; interval + ratio = numeric <span class="tag add">my addition</span>.</li>
<li>How to analyze <span class="tag add">my addition</span>: nominal → frequency, mode; ordinal → + median, percentiles; interval → + mean, standard deviation; ratio → + ratios, percent change, geometric mean.</li></ul>`},
{ id: "sets", title: "Data sets and their characteristics", html: `
<p><b>Structured</b> data sets have a predictable layout (rows and columns). <b>Unstructured</b> data sets (text, images, video) usually come from human-generated content.</p>
<table><thead><tr><th>Type</th><th>Description</th><th>Example</th></tr></thead><tbody>
<tr><td>Data matrix</td><td>Every object has the same numeric attributes, so objects are points in n-dimensional space (m × n matrix)</td><td>Books by price, sales, reviews, readers</td></tr>
<tr><td>Document data</td><td>Each document is a term vector; value = count of each term</td><td>team, coach, ball … counts</td></tr>
<tr><td>Transaction data</td><td>Each record is a set of items</td><td>{Bread, Coke, Milk}</td></tr>
<tr><td>Graph</td><td>Nodes and links</td><td>World Wide Web, molecular structures</td></tr>
<tr><td>Ordered</td><td>Order matters</td><td>Spatial, temporal, sequential, genetic sequence</td></tr>
<tr><td>Multimodal</td><td>Text, image, audio, video, sensors projected into a <b>joint embedding space</b></td><td>A dog photo lands near the text "a sleeping dog"</td></tr></tbody></table>
<figure><img src="img/document_data.jpg" alt="Document term-vector table" loading="lazy"><figcaption>Slide 21: each document is a row, each term a column, each value a count. Most values are zero: sparsity.</figcaption></figure>
<p>Characteristics: <b>dimensionality</b> (many attributes → curse of dimensionality), <b>sparsity</b> (most values 0; only presence counts), <b>resolution</b> (patterns depend on the scale).</p>
<p>Big data 4 Vs: <b>Volume, Velocity, Variety, Veracity</b>.</p>
<p><span class="tag lab">Lab</span> Lab 1 section 5.0 built a document-term matrix where most cells are zero.</p>`},
{ id: "quality", title: "Data quality: noise, outliers, missing values, duplicates", html: `
<table><thead><tr><th></th><th>Noise</th><th>Outlier</th></tr></thead><tbody>
<tr><td>Definition</td><td>Modification of original values</td><td>Object considerably different from most others</td></tr>
<tr><td>Example</td><td>Distorted phone voice, TV "snow"</td><td>Michael Jordan among average players</td></tr>
<tr><td>Wanted?</td><td>No, remove it</td><td>Sometimes it is the goal (fraud detection)</td></tr></tbody></table>
<p><b>Missing values</b> happen because information was not collected (people decline to give age or weight) or the attribute does not apply (annual income for a child). Five ways to handle them:</p>
<ol><li>Eliminate the data objects.</li><li>Estimate the missing values (e.g. mean or median <span class="tag add">my addition</span>).</li><li>Ignore the missing value during analysis.</li><li>Replace with all possible values,</li><li>weighted by their probabilities.</li></ol>
<p><b>Duplicate data</b> (same person, several emails) is a major issue when merging heterogeneous sources; handling it is <b>data cleaning</b>. Duplicates create a fake majority that sways people (網軍).</p>
<p><span class="tag lab">Lab</span> Lab 1 Q2 handled missing data with <code>.isnull().sum()</code>; section 4.2 handled duplicates.</p>`},
{ id: "prep", title: "Preprocessing: the seven techniques", html: `
<table><thead><tr><th>Technique</th><th>One line</th><th>Details</th></tr></thead><tbody>
<tr><td>Aggregation</td><td>Combine attributes or objects into one</td><td>Data reduction; change of scale (city → country); more stable data (less variability)</td></tr>
<tr><td>Sampling</td><td>Use a subset</td><td>Must be <b>representative</b>; sample size matters</td></tr>
<tr><td>Dimensionality reduction</td><td>Map many attributes to a few new ones</td><td>PCA, SVD</td></tr>
<tr><td>Feature subset selection</td><td>Keep only useful original attributes</td><td>Drop redundant (price vs sales tax) and irrelevant (student ID for GPA)</td></tr>
<tr><td>Feature creation</td><td>Build new, more informative attributes</td><td>Feature extraction (domain-specific); mapping to a new space (Fourier, wavelet); feature construction (combining)</td></tr>
<tr><td>Discretization, binarization</td><td>Continuous → categories; categories → 0/1</td><td><span class="tag lab">Lab</span> Lab 1 Q10: one-hot avoids the false order of integer codes (4 &gt; 2)</td></tr>
<tr><td>Attribute transformation</td><td>Apply one function to every value</td><td>x<sup>k</sup>, log x, e<sup>x</sup>, |x|; standardization, normalization</td></tr></tbody></table>
<figure><img src="img/sample_size.jpg" alt="Sample size vs probability" loading="lazy"><figcaption>Slide 40: probability that a sample contains at least one object from each of 10 groups. At 20 samples it is only about 20%; you need about 40–60 to be fairly sure.</figcaption></figure>
<h4>Curse of dimensionality</h4>
<p>As dimensions increase, data becomes sparse and <b>distance and density lose meaning</b>. The slides' experiment: generate 500 random points and compare the largest and smallest pairwise distance.</p>
<figure><img src="img/curse_dim.jpg" alt="Curse of dimensionality plot" loading="lazy"><figcaption>Slide 42: log10((max − min distance) / min distance) drops toward 0 as dimensions grow: the farthest and nearest pairs become almost equally far.</figcaption></figure>
<p>Why reduce dimensions: avoid the curse; save time and memory; allow visualization; remove irrelevant features and noise.</p>
<ul><li><b>PCA:</b> find a projection capturing the most variation; the new axes are the <b>eigenvectors of the covariance matrix</b>. Picture a tilted cigar-shaped cloud: the first axis runs along its length.</li>
<li><b>SVD:</b> M = UΣV<sup>T</sup>; keep the top k singular components (M<sub>reduced</sub> = U<sub>k</sub>Σ<sub>k</sub>). The slide warns "Careful!!!" (my reading: information is lost and the new axes are hard to interpret).</li>
<li><span class="tag lab">Lab</span> Lab 1 Q8–Q9: PCA (linear) vs t-SNE and UMAP (non-linear manifolds).</li></ul>
<p><b>Selection vs reduction:</b> selection keeps some original attributes; reduction creates new combined axes. <span class="tag lab">Lab</span> Lab 1 Q5 (variance thresholding) and Q6 (correlation filtering) are feature selection.</p>
<figure><img src="img/fourier.jpg" alt="Fourier transform example" loading="lazy"><figcaption>Slide 48 (feature creation by mapping to a new space): two sine waves, the same waves buried in noise, and the frequency view where two sharp peaks reveal the hidden pattern.</figcaption></figure>
<div class="callout ex"><b>Worked example: standardization</b> <span class="tag add">my addition</span><br>Reviewer A gives 70, 80, 90; reviewer C gives 20, 60, 100. A student gets 90 from A and 100 from C. <b>Both are z = 1.22</b>, so the scores are equally good.<br>
A: mean 80 · squared deviations 100, 0, 100 · variance 200/3 = 66.67 · σ = 8.165 · z(90) = 10 / 8.165 = 1.22.<br>
C: mean 60 · squared deviations 1600, 0, 1600 · variance 3200/3 = 1066.67 · σ = 32.66 · z(100) = 40 / 32.66 = 1.22.</div>`},
{ id: "quiz", title: "Quizzes for this lecture", html: `
<h4>What Will You Do for Chaos? <span class="tag quiz">Quiz</span> 0.13 / 0.2</h4>
<figure><img src="img/chaos_AB.jpg" alt="Shadow A and sculpture B" loading="lazy"><figcaption>Q1: B is the messy stick sculpture; A is its clean shadow.</figcaption></figure>
<ul><li><b>Q1</b> (data looks like B, you want pattern A): <b>aggregation, dimensionality reduction, feature subset selection.</b> You chose feature creation instead of aggregation.
<ul><li>Dimensionality reduction: a shadow is a 3D object projected to 2D.</li><li>Aggregation: the pattern only appears when many sticks combine.</li><li>Feature subset selection: only the sticks that form the shadow matter.</li><li>Not feature creation (adds information when you need to simplify); not sampling (a random subset breaks the pattern).</li></ul></li></ul>
<figure><img src="img/chaos_signals.jpg" alt="Complex signals in chaos" loading="lazy"><figcaption>Q2: no clean pattern is visible yet, like the noisy signal on slide 48.</figcaption></figure>
<ul><li><b>Q2</b> (complex signals mixed in chaos): <b>dimensionality reduction, feature subset selection, feature creation</b> (you got this right). The pattern is hidden, so you extract it by mapping to a new space.</li>
<li><b>Rule:</b> visible pattern to simplify toward → aggregate. Hidden pattern to uncover → create features.</li></ul>
<h4>Data Preparation Before Classification <span class="tag quiz">Quiz</span> 0.15 / 0.2</h4>
<figure><img src="img/q_dataprep_table.jpg" alt="Reviewer score table" loading="lazy"><figcaption>10 students, 5 reviewers. Notice student 2's "F5" from reviewer A and reviewer C's 20–99 range.</figcaption></figure>
<ul><li><b>Q1</b> first two steps: <b>data exploration, data cleaning</b> (correct). Always look first, then fix; "F5" is invalid.</li>
<li><b>Q2</b> after the scatter plot: <b>remove outliers AND normalize each reviewer's scores.</b> You chose only normalize. Reviewer C's range needs per-reviewer normalization, and extreme single scores would distort the means and standard deviations.</li></ul>
<h4>After-Class Exercises for 09/14 <span class="tag quiz">Quiz</span> 0.83 / 1</h4>
<ul><li>Why identify attribute types correctly: <b>accurate and meaningful data analysis; meaningful visualization and reporting</b>. Not "increase the database size" or "speed up data input".</li>
<li>Zip codes compared mathematically → <b>treated as ratio</b> (the option is cut off as "ra…" in the screenshot); implying a nonexistent order → <b>treated as ordinal</b>; inefficient queries because stored as unique, unrelated categories → <b>treated as nominal</b> (you picked interval). Unused option: interval.</li></ul>
<h4>Data Matrix vs. Document Data <span class="tag quiz">Quiz</span> 0.43 / 0.5</h4>
<ul><li>Data matrix: <b>numerical values; tabular format; primarily used for statistical analysis and ML models</b>. Not "unstructured text".</li>
<li>Document datasets: <b>paragraphs, sentences, words; may need NLP; used for text analysis and information retrieval</b>. Not "structured numerical data", and the key also rejects "organized in rows and columns" (you ticked it). <span class="tag odd">Odd key</span> the slides do turn documents into term vectors (rows and columns); the quiz means the raw documents.</li>
<li>Match: customer-review sentiment → <b>document</b>; stock-price prediction from history → <b>data matrix</b>; news recommendations from reading history → <b>document</b>; statistical model of sales factors → <b>data matrix</b>.</li></ul>
<h4>KDD Phase Identification for Course Topics Survey <span class="tag quiz">Quiz</span> 0.4 / 0.9</h4>
<p>Which KDD phases (pre-processing, data mining, evaluation) does each course part involve? Official key:</p>
<div class="tbl"><table><thead><tr><th>Course part</th><th>Pre-processing</th><th>Data mining</th><th>Evaluation</th></tr></thead><tbody>
<tr><td>Introduction and Data</td><td>✓</td><td>✓</td><td>✓</td></tr><tr><td>Classification</td><td></td><td>✓</td><td>✓</td></tr><tr><td>Text Mining</td><td>✓</td><td>✓</td><td>✓</td></tr>
<tr><td>Lab Assignment 1</td><td>✓</td><td></td><td>✓</td></tr><tr><td>Lab Assignment 2</td><td>✓</td><td>✓</td><td>✓</td></tr><tr><td>Clustering</td><td>✓</td><td>✓</td><td></td></tr>
<tr><td>Project Process Report</td><td>✓</td><td>✓</td><td>✓</td></tr><tr><td>Association Rules</td><td>✓</td><td>✓</td><td>✓</td></tr><tr><td>Paper presentation, final exam, final demo</td><td>✓</td><td>✓</td><td>✓</td></tr></tbody></table></div>
<p class="small muted">A survey of the professor's course design, so these are his judgments rather than rules; learn his pattern (Classification has no pre-processing, Lab 1 no data mining, Clustering no evaluation).</p>
<h4>Assessing Academic Data Quality <span class="tag quiz">Quiz</span> 0.1 / 0.2</h4>
<p>Average teaching-evaluation scores by college, Academic Year 114 (semester 1 / semester 2): Humanities and Social Sciences 4.67 / 4.67; Engineering 4.43 / 4.50; Science 4.44 / 4.53; Life Sciences and Medicine 4.61 / 4.64; Tsinghua College 4.66 / 4.67; Management 4.64 / 4.66; Education 4.54 / 4.54; Arts 4.64 / 4.66; EECS 4.54 / 4.55; overall 4.57 / 4.60.</p>
<ul><li>Can we conclude Tsinghua College and Humanities (top two) really have the best teaching? <b>False.</b></li>
<li>Problems in interpreting the data: <b>inconsistent psychological thresholds across colleges</b> (one college's "Strongly Agree" may be another's "Agree") and <b>lack of equal intervals</b> (the gap between "Agree" and "Strongly Agree" is not proven equal to "Neutral"–"Agree": the scale is <b>ordinal</b>, so averaging is questionable). Not "data homogeneity: mean can't be computed because students have different GPAs", not "departmental homogeneity" (you ticked both).</li></ul>`}
  ],
  exam: [
    "A number is not automatically ratio: zip code is nominal, °C is interval.",
    "20°C is not twice as hot as 10°C (no true zero).",
    "Noise is corruption; an outlier may be the interesting finding.",
    "Feature selection keeps original attributes; dimensionality reduction creates new ones.",
    "Feature creation adds information: use it to uncover hidden patterns, not to simplify.",
    "Redundant = duplicated information; irrelevant = no information.",
    "Curse of dimensionality breaks distance-based methods: kNN, clustering, density, outliers."
  ],
  connections: [
    "Curse of dimensionality → bag-of-words limits (L4) and SNN clustering (L8).",
    "Outliers → K-means vs K-medoids (L7) and outlier analysis (L8).",
    "One-hot encoding → Word2Vec input (L4).",
    "Standardization → needed before Euclidean distance when scales differ (L1B)."
  ]
});

/* ---------------- 1B ---------------- */
DM.lectures.push({
  id: "l1b", code: "1B", sessions: "Sessions 1–2 · part 2", group: "Introduction and Data",
  title: "Similarity, density and data exploration", taught: false,
  summary: "Distance and similarity measures (Euclidean, Minkowski, Mahalanobis, SMC, Jaccard, cosine, correlation), density, summary statistics and visualization.",
  sections: [
{ id: "simdis", title: "Similarity vs dissimilarity", html: `
<ul><li><b>Similarity:</b> how alike two objects are; higher when more alike; often in [0, 1].</li>
<li><b>Dissimilarity:</b> how different they are; lower when more alike; minimum often 0; upper limit varies.</li></ul>
<p><b>Distance properties</b> (a distance meeting all three is a <b>metric</b>):</p>
<ol><li>Positive definiteness: d(p, q) ≥ 0, and d(p, q) = 0 only if p = q.</li><li>Symmetry: d(p, q) = d(q, p).</li><li>Triangle inequality: d(p, r) ≤ d(p, q) + d(q, r).</li></ol>
<p><b>Similarity properties:</b> s(p, q) = 1 (maximum) only if p = q; s(p, q) = s(q, p).</p>`},
{ id: "euclid", title: "Euclidean and Minkowski distance", html: `
<div class="fx">dist(p, q) = √( Σ<sub>k=1..n</sub> (p<sub>k</sub> − q<sub>k</sub>)<sup>2</sup> )</div>
<p>n = number of attributes; p<sub>k</sub>, q<sub>k</sub> = the k-th attribute of p and q. <b>Standardize first if the scales differ.</b></p>
<div class="fx">dist(p, q) = ( Σ<sub>k=1..n</sub> |p<sub>k</sub> − q<sub>k</sub>|<sup>r</sup> )<sup>1/r</sup></div>
<ul><li>r = 1: Manhattan / city-block (L1).</li><li>r = 2: Euclidean (L2).</li><li>r → ∞: supremum (L∞) = the largest single difference.</li></ul>
<div class="callout ex"><b>Slide 54 table</b>, P1 = (1, 2, 3, 4, 5) vs (0, 0, 0, 0, 0): differences 1, 2, 3, 4, 5.<br>
r = 1: 1+2+3+4+5 = <b>15</b> · r = 2: √(1+4+9+16+25) = √55 = <b>7.416</b> · r = 3: 6.082 · r = 4: 5.594 · r = 5: 5.360 · r = ∞: max = <b>5</b>.<br>
Note how the value shrinks toward the largest difference as r grows.</div>
<div class="callout ex"><b>Small example</b> <span class="tag add">my addition</span>: p = (0, 2), q = (3, 6). Differences 3, 4. Manhattan 7 · Euclidean √(9+16) = 5 · supremum 4.</div>`},
{ id: "maha", title: "Mahalanobis distance", html: `
<div class="fx">d(x, y) = √( (x − y)<sup>T</sup> S<sup>−1</sup> (x − y) )</div>
<p>S = covariance matrix of the input data. The slides: Mahalanobis transforms the variables into covariance, makes the covariance equal to 1, then calculates a simple Euclidean distance.</p>
<p><b>Intuition:</b> along a direction where the data spreads a lot (high correlation), a step "costs" less; in a direction where almost no data lies, the same step counts as far.</p>
<figure><img src="img/q_mahalanobis.jpg" alt="Mahalanobis quiz scatter" loading="lazy"><figcaption><span class="tag quiz">Quiz</span> Data points 1 and 2 are the same Euclidean distance from the orange center. Point 1 lies along the diagonal spread, so it is closer in Mahalanobis distance.</figcaption></figure>
<div class="callout ex"><b>Numbers</b> <span class="tag add">my addition</span>: covariance S = [[1, 0.8], [0.8, 1]] (strong positive correlation). Offset (1, 1) along the spread: Mahalanobis <b>1.054</b>. Offset (1, −1) against it: Mahalanobis <b>3.162</b>. Both have Euclidean √2 = 1.414.</div>
<p>Use it <b>when correlations between variables matter</b>. Euclidean treats all dimensions equally and ignores correlation.</p>`},
{ id: "binary", title: "Binary similarity: SMC and Jaccard", html: `
<p>For binary vectors p and q count: M<sub>01</sub> (p = 0, q = 1), M<sub>10</sub>, M<sub>00</sub>, M<sub>11</sub>.</p>
<div class="fx">SMC = (M<sub>11</sub> + M<sub>00</sub>) / (M<sub>01</sub> + M<sub>10</sub> + M<sub>11</sub> + M<sub>00</sub>)</div>
<div class="fx">J = M<sub>11</sub> / (M<sub>01</sub> + M<sub>10</sub> + M<sub>11</sub>)</div>
<div class="callout ex"><b>Example</b> <span class="tag add">my addition</span>: p = 1000000000, q = 0000001001. M<sub>01</sub> = 2, M<sub>10</sub> = 1, M<sub>00</sub> = 7, M<sub>11</sub> = 0. SMC = 7/10 = <b>0.7</b>. J = 0/3 = <b>0</b>. The two baskets share no item, but SMC calls them 70% similar because of the shared zeros.</div>
<p><b>Use Jaccard for sparse, asymmetric data</b> (shopping baskets, documents) where 0–0 matches mean nothing.</p>`},
{ id: "cosine", title: "Cosine similarity", html: `
<div class="fx">cos(d<sub>1</sub>, d<sub>2</sub>) = (d<sub>1</sub> · d<sub>2</sub>) / (‖d<sub>1</sub>‖ ‖d<sub>2</sub>‖)</div>
<div class="callout ex"><b>Slide 59</b>: d1 = 3 2 0 5 0 0 0 2 0 0, d2 = 1 0 0 0 0 0 0 1 0 2.<br>
d1 · d2 = 3·1 + 2·1 (positions 1 and 8) = <b>5</b><br>
‖d1‖ = √(9+4+25+4) = √42 = <b>6.481</b><br>
‖d2‖ = √(1+1+4) = √6 = <b>2.449</b> (the slide prints 2.245, a typo; the final answer uses the correct value)<br>
cos = 5 / (6.481 × 2.449) = <b>0.3150</b></div>
<p>Cosine measures the <b>angle</b>, ignoring length: a long and a short document on the same topic score high. Used for document vectors (TF-IDF, L4) and in Lab 2 retrieval.</p>`},
{ id: "corr", title: "Correlation and weighted similarity", html: `
<p>Correlation measures the <b>linear</b> relationship. Standardize each object, then take the dot product:</p>
<div class="fx">p′<sub>k</sub> = (p<sub>k</sub> − mean(p)) / std(p), &nbsp; q′<sub>k</sub> = (q<sub>k</sub> − mean(q)) / std(q), &nbsp; corr(p, q) = p′ · q′ <span class="muted">(divided by n, or n − 1, depending on the std used)</span></div>
<p>Range −1 to 1. Scatter plots on slide 61 show correlations from −1 to 1. Example <span class="tag add">my addition</span>: x = (1, 2, 3, 4), y = (2, 4, 5, 9) → corr = 0.965.</p>
<p><span class="tag lab">Lab</span> Lab 1 Q6: Pearson (linear) vs Spearman (monotonic, uses ranks).</p>
<p><b>Weighted similarity:</b> when attributes should not count equally, use weights w<sub>k</sub> between 0 and 1 that sum to 1.</p>`},
{ id: "density", title: "Density", html: `
<p>Density-based clustering (L8) needs a notion of density:</p>
<ul><li><b>Euclidean density, cell-based:</b> divide the region into equal-volume rectangular cells; density = number of points in the cell.</li>
<li><b>Euclidean density, center-based:</b> number of points within a specified radius of the point (this is what DBSCAN uses).</li>
<li>Probability density; graph-based density.</li></ul>`},
{ id: "explore", title: "Data exploration and summary statistics", html: `
<p>Exploration = a preliminary look at the data to pick the right tools and to use humans' ability to see patterns. The slides use the <b>Iris</b> data set (Fisher; 3 classes: Setosa, Virginica, Versicolour; 4 attributes: sepal width/length, petal width/length).</p>
<ul><li><b>Frequency and mode</b> for categorical values: frequency(v) = (number of objects with value v) / m; mode = most frequent value.</li>
<li><b>Percentile</b> (ordered data): the p-th percentile x<sub>p</sub> is a value such that p% of observed values are less than x<sub>p</sub>.</li>
<li><b>Mean</b> is sensitive to outliers, so the <b>median</b> or a trimmed mean is also used.</li>
<li><b>Range</b> = max − min; <b>variance / standard deviation</b> = most common spread measure, also outlier-sensitive.</li></ul>`},
{ id: "viz", title: "Visualization", html: `
<p>Visualization converts data into a visual or tabular format. Three concepts: <b>representation</b> (map information to graphical elements), <b>arrangement</b> (placement of elements), <b>selection</b> (eliminate or de-emphasize objects and attributes).</p>
<table><thead><tr><th>Technique</th><th>What it shows</th></tr></thead><tbody>
<tr><td>Histogram</td><td>Distribution of one variable in bins; shape depends on number of bins</td></tr>
<tr><td>Box plot</td><td>10th, 25th, 50th, 75th, 90th percentiles and outliers</td></tr>
<tr><td>Scatter plot (array)</td><td>Relationship of attribute pairs; size, shape, color add attributes</td></tr>
<tr><td>Contour plot</td><td>Regions of similar values (elevation, temperature)</td></tr>
<tr><td>Matrix plot</td><td>The data matrix or a similarity matrix, normalized, sorted by class</td></tr>
<tr><td>Parallel coordinates</td><td>High-dimensional data on parallel axes; ordering of axes matters</td></tr>
<tr><td>Star plot</td><td>One axis per attribute radiating from a center; polygon per object</td></tr>
<tr><td>Chernoff faces</td><td>Each attribute mapped to a facial feature; one face per object</td></tr></tbody></table>
<p><b>Do's and don'ts:</b> apprehension, clarity, consistency, efficiency, necessity, truthfulness. <span class="tag lab">Lab</span> Lab 1 used box plots for text_length outliers.</p>`},
{ id: "quiz", title: "Quizzes for this lecture", html: `
<h4>Mahalanobis Distance <span class="tag quiz">Quiz</span> 0.2 / 0.2</h4>
<ul><li>Q1: which point is closer in Mahalanobis distance? <b>Data point 1.</b></li><li>Q2: why? <b>Mahalanobis scales down directions with high correlation, so that point is closer.</b></li></ul>
<h4>After-Class Exercises 09/21 <span class="tag quiz">Quiz</span> 2 / 2</h4>
<ul><li>Q1 match: √Σ(p<sub>k</sub> − q<sub>k</sub>)<sup>2</sup> = <b>Euclidean</b>; √((x−y)<sup>T</sup>S<sup>−1</sup>(x−y)) = <b>Mahalanobis</b> (Minkowski and Jaccard were distractors).</li>
<li>Q2 when is Mahalanobis preferred? <b>When correlations among variables matter / relationships between variables are crucial.</b> Not "equal treatment of dimensions" (that is Euclidean), not "quicker".</li></ul>`}
  ],
  exam: [
    "SMC counts 0–0 matches; Jaccard ignores them. Use Jaccard for sparse binary data.",
    "Minkowski r = 1 Manhattan, r = 2 Euclidean, r = ∞ largest single difference.",
    "Cosine ignores vector length; it measures angle.",
    "Mahalanobis accounts for correlation; Euclidean treats all dimensions equally.",
    "Mean and variance are outlier-sensitive; median and trimmed mean are not."
  ],
  connections: [
    "Euclidean and cosine → kNN (L3), K-means (L7), TF-IDF retrieval (L4).",
    "Center-based density → DBSCAN (L8).",
    "Correlation → feature selection (Lab 1) and cluster validity via correlation (L8)."
  ]
});

/* ---------------- 2 ---------------- */
DM.lectures.push({
  id: "l2", code: "2", sessions: "Sessions 3–4 · part 1", group: "Classification",
  title: "Decision trees and evaluating classifiers", taught: false,
  summary: "Classification setup, decision tree induction, entropy / Gini / error, information gain, confusion matrix metrics, confidence intervals, overfitting and pruning.",
  sections: [
{ id: "def", title: "What classification is", html: `
<p>Given a <b>training set</b> of records, each with attributes and one <b>class</b> attribute, find a model that predicts the class from the other attributes. Goal: assign previously unseen records a class as accurately as possible; a <b>test set</b> measures accuracy.</p>
<table><thead><tr><th>Supervised (classification)</th><th>Unsupervised (clustering)</th></tr></thead><tbody>
<tr><td>Training data has class labels</td><td>Class labels unknown</td></tr><tr><td>New data classified from the training set</td><td>Aim: establish whether clusters exist</td></tr></tbody></table>
<p>Process: training set → learning algorithm → <b>learn model</b> (induction) → <b>apply model</b> to test set (deduction). Examples: spam filtering, medical diagnosis, biological taxonomy.</p>
<p>Why classify? The brain cannot handle unorganized data beyond limits: <b>Dunbar's number (~150)</b> stable relationships (Robin Dunbar, from the neocortex ratio).</p>
<p>Data preparation: data cleaning (noise, missing values), relevance analysis (feature selection), data transformation (generalize, normalize). Evaluation criteria: predictive accuracy, speed and scalability, robustness (noise, missing values), scalability, interpretability.</p>`},
{ id: "tree", title: "Decision tree induction", html: `
<figure><img src="img/dtree.jpg" alt="Decision tree example" loading="lazy"><figcaption>Slide 10: training data (Refund, Marital Status, Taxable Income → Cheat) and the learned tree: Refund = Yes → NO; else MarSt = Married → NO; else TaxInc &lt; 80K → NO, &gt; 80K → YES.</figcaption></figure>
<p><b>Story:</b> ID3 (Ross Quinlan, 1986) reached 100% accuracy on King-Rook vs King-Knight chess endgames. Chess experts and symbolic-AI experts dismissed it ("not how a grandmaster thinks", "meaningless statistical fluke"). Lesson: machines can discover high-performing rules directly from data without mimicking human thought.</p>
<div class="algo"><b>Basic algorithm (greedy, top-down, recursive, divide and conquer)</b>
<ol><li>Start with all training examples at the root. Attributes are categorical (discretize continuous ones in advance).</li>
<li>Choose the test attribute by a heuristic / statistical measure (e.g. information gain).</li>
<li>Partition the examples by that attribute; recurse on each partition.</li>
<li>Stop when all samples at a node belong to the same class, or no samples are left.</li></ol></div>
<p>Issues: how to specify the attribute test condition, how to determine the best split, when to stop. <b>Greedy:</b> prefer nodes with a homogeneous class distribution, which needs a measure of node <b>impurity</b>.</p>`},
{ id: "impurity", title: "Impurity: entropy, Gini, classification error", html: `
<div class="fx">H(p<sub>1</sub>, …, p<sub>n</sub>) = Σ p<sub>i</sub> log<sub>2</sub>(1/p<sub>i</sub>) = −Σ p<sub>i</sub> log<sub>2</sub> p<sub>i</sub> &nbsp; (Σ p<sub>i</sub> = 1)</div>
<div class="fx">Gini(D) = 1 − Σ<sub>j</sub> p<sub>j</sub><sup>2</sup></div>
<div class="fx">Classification error(D) = 1 − max<sub>i</sub> p<sub>i</sub></div>
<p>Entropy measures randomness, surprise, uncertainty (Claude Shannon). P(1, 0, 0, 0) has entropy 0; P(0.25, 0.25, 0.25, 0.25) has the maximum, 2 bits. Gini comes from Corrado Gini's inequality measure.</p>
<figure><img src="img/impurity.jpg" alt="Entropy, Gini and error curves" loading="lazy"><figcaption>Slide 21: for two classes with proportion p, all three peak at p = 0.5: entropy at 1, Gini and error at 0.5. All are 0 for a pure node.</figcaption></figure>
<div class="callout ex"><b>Slides 18–21 exercise (blank in class):</b> 16/30 yellow moons, 14/30 blue circles. p<sub>1</sub> = 0.5333, p<sub>2</sub> = 0.4667.<br>
Entropy = −(0.5333 log<sub>2</sub> 0.5333 + 0.4667 log<sub>2</sub> 0.4667) = <b>0.9968</b><br>
Gini = 1 − (0.2844 + 0.2178) = <b>0.4978</b><br>
Error = 1 − 0.5333 = <b>0.4667</b><br>
All close to their maximum: the set is very mixed.</div>`},
{ id: "gain", title: "Information gain", html: `
<div class="fx">Δ = I(parent) − Σ<sub>j=1..k</sub> (N(v<sub>j</sub>) / N) · I(v<sub>j</sub>)</div>
<p>I = an impurity measure (entropy, Gini or error); N(v<sub>j</sub>) = records in child j; N = records at the parent. <b>Choose the attribute with the highest gain.</b></p>
<div class="callout ex"><b>Slide 23 example (income):</b> parent entropy 0.94 (14 records). Children: 4 records with entropy 1 (2/2 split), 6 with 0.92 (4/2), 4 with 0.81 (3/1).<br>
I(income) = 4/14 × 1 + 6/14 × 0.918 + 4/14 × 0.811 = 0.286 + 0.394 + 0.232 = <b>0.911</b><br>
Gain(income) = 0.940 − 0.911 = <b>0.029 ≈ 0.03</b> (low: income barely helps).</div>
<p><b>The full 14-record dataset</b> comes from the "Limitation of Information Gain" quiz <span class="tag quiz">Quiz</span> (9 yes, 5 no):</p>
<table><thead><tr><th>Age</th><th>Income</th><th>Student</th><th>Credit</th><th>Buys computer</th></tr></thead><tbody>
<tr><td>21…30</td><td>high</td><td>no</td><td>excellent</td><td>no</td></tr><tr><td>&lt;=20</td><td>high</td><td>no</td><td>fair</td><td>no</td></tr><tr><td>31…40</td><td>high</td><td>no</td><td>fair</td><td>yes</td></tr><tr><td>31…40</td><td>high</td><td>yes</td><td>fair</td><td>yes</td></tr>
<tr><td>31…40</td><td>low</td><td>yes</td><td>excellent</td><td>yes</td></tr><tr><td>41…50</td><td>low</td><td>yes</td><td>excellent</td><td>no</td></tr><tr><td>&lt;=20</td><td>low</td><td>yes</td><td>fair</td><td>yes</td></tr><tr><td>&gt;50</td><td>low</td><td>yes</td><td>fair</td><td>yes</td></tr>
<tr><td>&gt;50</td><td>medium</td><td>no</td><td>excellent</td><td>no</td></tr><tr><td>31…40</td><td>medium</td><td>no</td><td>excellent</td><td>yes</td></tr><tr><td>21…30</td><td>medium</td><td>yes</td><td>excellent</td><td>yes</td></tr><tr><td>21…30</td><td>medium</td><td>no</td><td>fair</td><td>no</td></tr>
<tr><td>41…50</td><td>medium</td><td>no</td><td>fair</td><td>yes</td></tr><tr><td>41…50</td><td>medium</td><td>yes</td><td>fair</td><td>yes</td></tr></tbody></table>
<div class="callout ex"><b>All four gains</b> (checked by code):<br>
<b>Age</b> (5 values): &lt;=20 1/1, 21…30 1/2, 31…40 4/0, 41…50 2/1, &gt;50 1/1 (yes/no) → gain <b>0.261</b> (the quiz says 0.26)<br>
<b>Student</b>: yes 6/1, no 3/4 → gain <b>0.152</b> (quiz: 0.151)<br>
<b>Credit rating</b>: fair 6/2, excellent 3/3 → gain <b>0.048</b><br>
<b>Income</b>: high 2/2, medium 4/2, low 3/1 → gain <b>0.029</b><br>
Age wins, but partly because it has the most values.</div>
<p><b>Limitation of information gain</b> <span class="tag quiz">Quiz</span>: a gain is low when each value's class distribution looks like the parent's (income). It is higher when some value has a very different distribution (31…40 is all yes) and when the partitions are equal-sized (student 7/7). It is biased toward attributes with many values: Age has 5 values, so many small, purer partitions inflate its gain.</p>
<p>Trap <span class="tag add">my addition</span>: always weight each child by its size; information gain favors attributes with many values.</p>
<p><b>Decision tree pros:</b> inexpensive to build; very fast to classify; easy to interpret when small; accuracy comparable on simple data sets; easy to generate rules. <b>Cons:</b> overfitting; rectangular (axis-parallel) partitions handle correlated features poorly; can be large (pruning needed); not good with streaming data.</p>`},
{ id: "metrics", title: "Confusion matrix and metrics", html: `
<table><thead><tr><th></th><th>Predicted Yes</th><th>Predicted No</th></tr></thead><tbody>
<tr><td><b>Actual Yes</b></td><td>a = TP</td><td>b = FN</td></tr><tr><td><b>Actual No</b></td><td>c = FP</td><td>d = TN</td></tr></tbody></table>
<div class="fx">Accuracy = (a + d) / (a + b + c + d)</div>
<div class="fx">Precision p = a / (a + c) &nbsp; · &nbsp; Recall r = a / (a + b) &nbsp; · &nbsp; F = 2rp / (r + p) = 2a / (2a + b + c)</div>
<div class="fx">Weighted accuracy = (w<sub>1</sub>a + w<sub>4</sub>d) / (w<sub>1</sub>a + w<sub>2</sub>b + w<sub>3</sub>c + w<sub>4</sub>d)</div>
<p>Precision is biased toward C(Yes|Yes) and C(Yes|No); recall toward C(Yes|Yes) and C(No|Yes); F toward all except C(No|No).</p>
<div class="callout ex"><b>Binary example</b> <span class="tag add">my addition</span>: a = 40, b = 10, c = 20, d = 30. Accuracy = 70/100 = 0.70. Precision = 40/60 = 0.667. Recall = 40/50 = 0.80. F = 80/110 = 0.727.</div>
<div class="callout ex"><b>Slide 28 multi-class exercise (blank in class):</b><br>
<table><thead><tr><th></th><th>Pred 1</th><th>Pred 2</th><th>Pred 3</th></tr></thead><tbody><tr><td>Actual 1</td><td>5</td><td>2</td><td>1</td></tr><tr><td>Actual 2</td><td>0</td><td>27</td><td>3</td></tr><tr><td>Actual 3</td><td>2</td><td>3</td><td>6</td></tr></tbody></table>
Precision = diagonal ÷ <b>column</b> sum; recall = diagonal ÷ <b>row</b> sum.<br>
Class 1: P = 5/7 = 0.714, R = 5/8 = 0.625 · Class 2: P = 27/32 = 0.844, R = 27/30 = 0.900 · Class 3: P = 6/10 = 0.600, R = 6/11 = 0.545<br>
Micro precision = micro recall = (5 + 27 + 6) / 49 = <b>0.776</b> (pool all counts; equals accuracy here)<br>
Macro precision = (0.714 + 0.844 + 0.600)/3 = <b>0.719</b> · Macro recall = (0.625 + 0.900 + 0.545)/3 = <b>0.690</b><br>
The slide prints "Macro Precision" twice; the second is Macro Recall.</div>
<p><span class="tag lab">Lab</span> Lab 2 reported accuracy and macro F1: macro treats every class equally, so it exposes poor performance on small classes.</p>`},
{ id: "signif", title: "Significance and confidence intervals for accuracy", html: `
<p>M1: 85% on 30 instances. M2: 75% on 5000. Is M1 better? Not necessarily: the small test set gives a much less reliable estimate.</p>
<p>Each prediction is a Bernoulli trial (correct / wrong); x correct out of N follows Binomial(N, p). For large N (&gt; 30), accuracy ac is approximately normal with mean p and variance p(1 − p)/N.</p>
<div class="fx">p = [ 2·N·ac + Z<sub>α/2</sub><sup>2</sup> ± Z<sub>α/2</sub> √( Z<sub>α/2</sub><sup>2</sup> + 4·N·ac − 4·N·ac<sup>2</sup> ) ] / [ 2(N + Z<sub>α/2</sub><sup>2</sup>) ]</div>
<p>Z values: 0.99 → 2.58 · 0.98 → 2.33 · 0.95 → 1.96 · 0.90 → 1.65.</p>
<div class="callout ex"><b>Slide 33:</b> ac = 0.8, 95% (Z = 1.96).<br>
N = 100: 2·100·0.8 = 160; Z<sup>2</sup> = 3.8416; inside root 3.8416 + 320 − 256 = 67.84 → √ = 8.237; × 1.96 = 16.14. Denominator 2(103.84) = 207.68.<br>
Lower = (160 + 3.84 − 16.14) / 207.68 = <b>0.711</b>; upper = (163.84 + 16.14)/207.68 = <b>0.867</b> (slide: 0.866).<br>
Table: N = 50 [0.670, 0.888] · 500 [0.763, 0.833] · 1000 [0.774, 0.824] · 5000 [0.789, 0.811]. Larger N → narrower interval.</div>
<div class="callout ex"><b>Significance Testing 10/05 quiz setup</b> <span class="tag quiz">Quiz</span>: Honey Times 40% (n = 200), Daily Yesterday 50% (n = 100), 95%.<br>
<b>Professor's method (formula sheet of the mock final, Q4.2):</b> build an interval around the <i>difference</i> and check whether it contains 0.
<div class="fx">d = |p<sub>1</sub> − p<sub>2</sub>| · σ<sup>2</sup> = p<sub>1</sub>(1 − p<sub>1</sub>)/n<sub>1</sub> + p<sub>2</sub>(1 − p<sub>2</sub>)/n<sub>2</sub> · d<sub>t</sub> = d ± Z<sub>α/2</sub> · σ</div>
d = |0.40 − 0.50| = 0.10; σ<sup>2</sup> = 0.4·0.6/200 + 0.5·0.5/100 = 0.0012 + 0.0025 = 0.0037 → σ = 0.0608; d<sub>t</sub> = 0.10 ± 1.96 × 0.0608 = 0.10 ± 0.119 = <b>[−0.019, 0.219]</b>. The interval <b>contains 0</b>, so the difference is <b>not significant</b>.<br>
<span class="small">Quick check I used before <span class="tag add">my addition</span>: each poll's own interval, Honey Times [33.2%, 46.8%] and Daily Yesterday [40.2%, 59.8%], overlap. Same answer here, but overlap is only a rough check (two intervals can overlap slightly while the difference is still significant), so on the exam use the difference method above.</span></div>`},
{ id: "overfit", title: "Underfitting, overfitting and pruning", html: `
<figure><img src="img/q_overfit.jpg" alt="Overfitting curve" loading="lazy"><figcaption><span class="tag quiz">Quiz</span> Training error keeps falling as nodes increase; test error falls, then rises after about 100 nodes. A (left) = underfitting, B (right) = overfitting.</figcaption></figure>
<ul><li><b>Underfitting:</b> model too simple; both training and test errors large.</li>
<li><b>Overfitting:</b> training error keeps dropping, test error rises. Causes <span class="tag quiz">Quiz</span>: noise, training set too small, memorizing training data too well, too many parameters.</li></ul>
<table><thead><tr><th>Pre-pruning</th><th>Post-pruning</th></tr></thead><tbody>
<tr><td>Halt tree construction early</td><td>Remove branches from a fully grown tree</td></tr>
<tr><td>Hard to choose a threshold</td><td>Use data different from training data to pick the best pruned tree</td></tr></tbody></table>
<p>Other practical issues: missing values, costs of classification.</p>`},
{ id: "quiz", title: "Quizzes for this lecture", html: `
<h4>Overfitting (Oct 5) <span class="tag quiz">Quiz</span> 0.15 / 0.3</h4>
<ul><li>Q1 overfitting region: <b>B</b> (underfitting = A).</li><li>Q2 causes: <b>noise, training set too small, memorizing too well, too many parameters</b>. Not "testing size too huge" (you ticked it) or "deep learning".</li></ul>
<h4>After-Class Exercise on Significance Testing of 10/05 <span class="tag quiz">Quiz</span> 0 / 0.1</h4>
<p>Election on November 28, 2026. Honey Times: Candidate Safer at 40% (survey of 200). Daily Yesterday: 50% (survey of 100). Both at 95% confidence.</p>
<ul><li>"Based on significance testing, can we conclude Candidate Safer has a higher support rate in Honey Times compared to Daily Yesterday?" → <b>False</b> (you answered True). Difference interval: d = 0.10, σ = √(0.0012 + 0.0025) = 0.0608, d<sub>t</sub> = 0.10 ± 0.119 = [−0.019, 0.219]. It contains 0, so the support rates are not significantly different (and 40% isn't higher anyway).</li></ul>
<h4>After Class Exercises of 10/05 <span class="tag quiz">Quiz</span> 0.13 / 0.2</h4>
<ul><li>Top three complications in classification tasks: <b>class imbalance, model interpretability, noise and outliers</b>. Not algorithm choice (you ticked it), not parameter tuning.</li>
<li>Match (all correct): medical diagnosis needs to understand the model's reasoning → <b>model interpretability</b>; fine-tuning parameters → <b>parameter tuning</b>; poor lighting or occlusion in images → <b>noise and outliers</b>; unsure whether to use deep learning or SVM → <b>algorithm choice</b>; fraud much rarer than legitimate transactions → <b>class imbalance</b>.</li></ul>
<h4>Limitation of Information Gain <span class="tag quiz">Quiz</span> 0.1 / 0.3</h4>
<ul><li>Income gain 0.03: <b>the class distribution of each attribute value is similar to that of the parent</b>.</li>
<li>Student gain 0.151: <b>a value's class distribution differs significantly from the parent's; the partitions are of equal size</b> (you picked "similar distribution").</li>
<li>Age gain 0.26: <b>a significantly different class distribution exists; the number of classes (attribute values) is excessively high</b>.</li>
<li>Survey (no points): is choosing Age influenced by information gain's bias toward multi-valued attributes? The key shows <b>Strongly Agree</b>.</li></ul>`}
  ],
  exam: [
    "Entropy max is 1 (2 classes), Gini and error max 0.5.",
    "Weight each child's impurity by its share of records.",
    "Precision divides by the predicted column; recall by the actual row.",
    "Micro pools counts (= accuracy for single-label multi-class); macro averages per class.",
    "A high accuracy on a tiny test set is not trustworthy: compare confidence intervals.",
    "Overfitting causes: noise, small training set, memorizing, too many parameters. Not a large test set."
  ],
  connections: [
    "Entropy → external cluster validity (L8).",
    "Overfitting → neural network limitations (L3), random forests reduce variance (L3).",
    "Macro F1 → Lab 2 classifier comparison."
  ]
});
