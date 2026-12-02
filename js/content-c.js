/* dm2026 portal content, part c: lectures 6, 7, 8, 9 */

/* ---------------- 6 ---------------- */
DM.lectures.push({
  id: "l6", code: "6", sessions: "Sessions 5–7 · part 3", group: "Text Mining",
  title: "Text mining, topic mining and graph learning", taught: false,
  summary: "Text vs non-text data, topic mining (LDA, Gibbs sampling, TextRank, BERTopic), GraphRAG and graph neural networks (GCN, GraphSAGE, GAT).",
  sections: [
{ id: "tm", title: "Text mining overview", html: `
<ul><li><b>Non-text data</b> is objective sensor data (thermometer 24°C, GPS 37°N, blood pressure 126/70). <b>Text data</b> is subjective: humans interpret and report the world ("To be or not to be").</li>
<li><b>Data mining</b> works on numerical, categorical, relational data (clustering, classification, association rules). <b>Text mining</b> adds text processing (including NLP) as preprocessing.</li></ul>
<table><thead><tr><th>(Traditional) NLP objectives</th><th>Text mining objectives</th></tr></thead><tbody>
<tr><td>Understanding</td><td>Overview</td></tr><tr><td>Ability to answer</td><td>Know the trends</td></tr><tr><td>In perfect condition</td><td>Accept noise</td></tr></tbody></table>
<p>The boundary between them is becoming blurred.</p>`},
{ id: "topic", title: "Topic mining: definition and topic representation", html: `
<p>A topic is the key idea in text (theme / subject) at some granularity (sentence, article). Applications: hot topics in the 2016 presidential debates, what people like about Windows 10, what Facebook users talk about today, most-watched news.</p>
<div class="fx">Input: N documents S = {d<sub>1</sub>, …, d<sub>N</sub>} and k topics &nbsp;→&nbsp; Output: topics θ<sub>1</sub>, …, θ<sub>k</sub> and coverage μ<sub>i1</sub>, …, μ<sub>ik</sub> of each topic in each d<sub>i</sub></div>
<p><b>Problems with "terms as topics":</b> not generic (only simple topics; "uber issue" — political or transportation?); incomplete coverage (can't capture vocabulary variation); word sense ambiguity (Hollywood star vs stars in the sky; Apple Watch vs apple recipes).</p>
<p><b>Improved ideas:</b> (1) probabilistic topic model: <b>topic = word distribution</b>, e.g. Sports = {(sports, 0.2), (game, 0.01), (basketball, 0.005), (play, 0.003), (NBA, 0.01)…}: generic, easy to implement. (2) Concept topic model: topic = concept (e.g. ConceptNet).</p>
<p>Approaches: bag-of-words (mixture of unigram LMs, EM, PLSA, <b>LDA</b>); graph-based (<b>TextRank</b> 2004, reinforcement approach 2007, CollabRank 2008).</p>`},
{ id: "lda", title: "Latent Dirichlet Allocation and Gibbs sampling", html: `
<p><b>LDA = Latent Dirichlet Allocation</b> (Blei, Ng, Jordan, 2003). Not Linear Discriminant Analysis, which shares the acronym.</p>
<div class="fx">p(θ, z, w | α, β) = p(θ | α) Π<sub>n=1..N</sub> p(z<sub>n</sub> | θ) p(w<sub>n</sub> | z<sub>n</sub>, β)</div>
<p><b>Generative story:</b> when writing a document you (1) decide how many words; (2) decide distributions (Dir(α) for topics per document, Dir(β) for words per topic); (3) choose a topic; (4) choose a word from that topic; (5) repeat 3.</p>
<div class="callout ex"><b>Slide example:</b> 5 words, 50% food and 50% cute animals → "bread adorable dog eating banana": bread (food), adorable (animals), dog (animals), eating (food), banana (food).</div>
<div class="algo"><b>LDA learning with Gibbs sampling</b><ol><li>Choose the number of topics.</li><li>Randomly assign each word to a topic.</li><li>Iterate: for each word w in document d, compute p(topic t | document d) and p(word w | topic t), and reassign w to a topic by <b>p(t | d) × p(w | t)</b>.</li></ol></div>
<figure><img src="img/lda.jpg" alt="LDA Gibbs example" loading="lazy"><figcaption>Slide 118: "I eat fish and vegetables. / Dog and fish are pets. / My kitten eats fish." with 2 topics (red, purple).</figcaption></figure>
<div class="callout ex"><b>Reassigning "fish" in document 2:</b> purple: p(purple | 2) × p(fish | purple) = 0.5 × 0.33 = <b>0.165</b>. Red: p(red | 2) × p(fish | red) = 0.5 × 0.2 = <b>0.1</b>. 0.165 &gt; 0.1, so fish moves to <b>purple</b> (strictly, Gibbs samples in proportion to these values; the slide takes the larger).</div>`},
{ id: "textrank", title: "TextRank (graph-based)", html: `
<p>Build a directed graph whose nodes are <b>terms, phrases or sentences</b>.</p>
<ul><li><b>Term nodes:</b> connect terms based on <b>slop</b> (slop 0 = adjacent words; slop 1 = one word may sit between).</li>
<li><b>Phrase nodes:</b> connect compound words and neighbor words (ipod shuffle, new, smallest).</li>
<li><b>Sentence nodes:</b> connect neighbor sentences and sentences sharing compound terms or phrases.</li></ul>
<figure><img src="img/textrank.jpg" alt="TextRank phrase graph" loading="lazy"><figcaption>Slide 122: "I love the new ipod shuffle. It is the smallest ipod." as a phrase graph.</figcaption></figure>
<div class="fx">WS(V<sub>i</sub>) = (1 − d) + d · Σ<sub>j ∈ In(V<sub>i</sub>)</sub> [ w<sub>ji</sub> / Σ<sub>V<sub>k</sub> ∈ Out(V<sub>j</sub>)</sub> w<sub>jk</sub> ] · WS(V<sub>j</sub>)</div>
<p>d = damping factor (0.85); the sum is the score flowing in from parent nodes, each weighted by its share of the parent's outgoing edge weight.</p>
<div class="callout ex"><b>Slide example:</b> "the" has parents new (0.5), love (0.6), is (0.7) with normalized edge weights 0.1, 0.2, 0.3.<br>
WS(the) = 0.15 + 0.85 × (0.1 × 0.5 + 0.2 × 0.6 + 0.3 × 0.7) = 0.15 + 0.85 × 0.38 = 0.15 + 0.323 = <b>0.473</b></div>
<p><b>Pros:</b> uses structure and syntax; mutual influence. <b>Cons:</b> common words get higher scores (as "the" shows).</p>`},
{ id: "bertopic", title: "BERTopic and GraphRAG", html: `
<p><b>BERTopic</b> fixes LDA's bag-of-words assumption (ignores token context). Pipeline: <b>embed</b> documents with pretrained Transformers (Sentence-BERT) → <b>reduce</b> dimensions (manifold reduction) → <b>cluster</b> by density and extract topic words with <b>class-based TF-IDF</b>. It keeps the semantic context that probabilistic bag-of-words models discard.</p>
<table><thead><tr><th>Long-context LLMs</th><th>GraphRAG</th></tr></thead><tbody>
<tr><td>Process large text directly</td><td>Extract entities and relationships from text</td></tr>
<tr><td>High computational cost and latency</td><td>Organize them into knowledge graphs</td></tr>
<tr><td>"Lost in the middle": may overlook information buried in long texts</td><td>Global understanding and multi-hop reasoning</td></tr></tbody></table>
<p>Key idea: from reading more text to <b>connecting information</b>.</p>`},
{ id: "gnn", title: "Graph neural networks: GCN, GraphSAGE, GAT", html: `
<p>Learn from entities (nodes: people, organizations, concepts) and relationships (edges). Applications: knowledge graphs, recommendation, relational reasoning.</p>
<ul><li><b>GCN</b> (Kipf et al., 2017): graph convolution aggregates features from neighboring nodes, like image convolution aggregates nearby pixels.</li>
<li><b>GraphSAGE:</b> learns how to propagate information; each node's neighborhood defines a computation graph. <b>Uniformly sample S neighbors</b> for K hops (K = 2: first hop with aggregator Q1/W1, second with Q2/W2). Aggregators: <b>mean</b>, <b>pool</b> (element-wise max), <b>LSTM</b>. Generalizes to <b>unseen nodes</b>.</li>
<li><b>GAT (Graph Attention Network):</b> GraphSAGE's aggregators do not consider edge importance; GAT uses attention to weight neighbors differently.</li></ul>
<div class="fx">e<sub>ij</sub> = LeakyReLU( a · [ W h<sub>i</sub> ⊕ W h<sub>j</sub> ] ) &nbsp; → &nbsp; α<sub>ij</sub> = softmax over j ∈ N<sub>i</sub> of e<sub>ij</sub> &nbsp; → &nbsp; h′<sub>i</sub> = Σ α<sub>ij</sub> W h<sub>j</sub></div>
<p>Steps: linearly transform node features by W and concatenate (⊕); transform by the attention vector a; normalize with softmax over neighbors; aggregate weighted features. <b>Multi-head:</b> K attention units with distinct W<sup>k</sup> and α<sub>ij</sub>, combined.</p>`}
  ],
  exam: [
    "LDA here = Latent Dirichlet Allocation (topic model), not Linear Discriminant Analysis.",
    "Topic = a distribution over words, not a single term.",
    "Gibbs reassignment uses p(topic | doc) × p(word | topic).",
    "TextRank: d = 0.85; con: common words score high.",
    "BERTopic: embed → reduce → cluster → class-based TF-IDF.",
    "GraphSAGE samples neighbors and handles unseen nodes; GAT weights neighbors by attention."
  ],
  connections: [
    "TF-IDF (L4) → class-based TF-IDF in BERTopic.",
    "Density clustering (L8) is BERTopic's clustering step.",
    "Attention (L5) → GAT; RAG (L5) → GraphRAG."
  ]
});

/* ---------------- 7 ---------------- */
DM.lectures.push({
  id: "l7", code: "7", sessions: "Sessions 8–9 · part 1", group: "Clustering",
  title: "Clustering basics, K-means, K-medoids, hierarchical clustering", taught: false,
  summary: "What clustering is, cluster types, method categories, K-means and its limits, K-medoids (PAM, CLARA, CLARANS), agglomerative clustering and linkage.",
  sections: [
{ id: "basics", title: "What clustering is", html: `
<p>Group data so objects are <b>similar within a cluster</b> and <b>dissimilar to other clusters</b>; no predefined classes (unsupervised classification).</p>
<p><b>Not cluster analysis:</b> supervised classification (has labels), simple segmentation (alphabetical groups), results of a query (external specification), graph partitioning (related but not identical).</p>
<p><b>Good clustering:</b> high intra-cluster similarity, low inter-cluster similarity. Quality depends on the similarity measure, the cluster definition and representation, and the algorithm.</p>
<p><b>Requirements:</b> scalability; insensitivity to input order; noise handling; high dimensionality; arbitrary shapes (not only spheres); different attribute types; minimal domain knowledge for parameters; constraints; interpretability.</p>
<table><thead><tr><th>Cluster type</th><th>Definition</th></tr></thead><tbody>
<tr><td>Well-separated</td><td>Each point closer to points in its cluster than to any outside</td></tr>
<tr><td>Center-based</td><td>Closer to its center: <b>centroid</b> (average) or <b>medoid</b> (most representative point)</td></tr>
<tr><td>Contiguity-based</td><td>Closer to one or more other points in the cluster (nearest neighbor, transitive)</td></tr>
<tr><td>Density-based</td><td>Dense region separated by low-density regions; for irregular or intertwined clusters with noise</td></tr>
<tr><td>Conceptual</td><td>Share a common property (e.g. two overlapping circles)</td></tr>
<tr><td>Objective function</td><td>Minimize/maximize an objective; enumerating all partitions is NP-hard; hierarchical = local objectives, partitional = global</td></tr></tbody></table>
<p><b>Five categories:</b> partitioning, hierarchical, density-based, grid-based (multi-level granularity), model-based (fit a model per cluster).</p>`},
{ id: "kmeans", title: "K-means", html: `
<div class="algo"><b>K-means</b> (partitioning; most widely used)<ol><li>Randomly initialize k cluster means.</li><li>Assign each object to the nearest mean.</li><li>Recompute each cluster mean.</li><li>Repeat 2–3 until the clustering converges (or until few changes).</li></ol></div>
<ul><li>Results vary between runs (random initialization). Closeness: Euclidean, cosine, correlation. Most convergence happens in the first iterations.</li>
<li><b>Complexity O(n × K × I × d)</b>: n points, K clusters, I iterations, d attributes.</li></ul>
<div class="fx">SSE = Σ<sub>i=1..K</sub> Σ<sub>x ∈ C<sub>i</sub></sub> dist(m<sub>i</sub>, x)<sup>2</sup></div>
<p>m<sub>i</sub> = representative point (the mean) of cluster C<sub>i</sub>. Of two clusterings, prefer the smaller SSE.</p>
<div class="callout ex"><b>Worked example</b> <span class="tag add">my addition</span>: points 1, 2, 3, 8, 9, 10, 25; k = 2; start means 1 and 8.<br>
Iteration 1: {1, 2, 3} (closer to 1), {8, 9, 10, 25} → new means 2 and 13.<br>
Iteration 2: 8 is |8 − 2| = 6 from 2 and |8 − 13| = 5 from 13 → stays. No change: <b>converged</b>.<br>
SSE = (1 + 0 + 1) + (25 + 16 + 9 + 144) = <b>196</b>. The outlier 25 alone adds 144 and drags the mean to 13, far from 8, 9, 10.</div>
<p><b>Initial-centroid problem fixes:</b> multiple runs (helps, but probability is not on your side); sample and use hierarchical clustering for initial centroids; pick more than k and keep the most widely separated; postprocessing; <b>bisecting K-means</b> (less sensitive to initialization; can give a partitional or hierarchical result).</p>
<p><b>Limitations:</b> clusters of differing <b>sizes</b>, differing <b>densities</b>, <b>non-globular shapes</b>; sensitive to outliers.</p>
<div class="figrow"><figure><img src="img/q_kmeans_size.jpg" alt="K-means differing sizes" loading="lazy"><figcaption>Differing sizes: a big cluster gets split while small ones absorb its points.</figcaption></figure>
<figure><img src="img/q_kmeans_density.jpg" alt="K-means differing density" loading="lazy"><figcaption>Differing density: the spread-out cluster is chopped up.</figcaption></figure>
<figure><img src="img/q_kmeans_shape.jpg" alt="K-means non-globular" loading="lazy"><figcaption>Non-globular shapes: interlocking crescents get cut across.</figcaption></figure></div>
<p>How to tell them apart <span class="tag quiz">Quiz</span>: look at <b>how many points</b> (size), <b>how tightly packed</b> (density), <b>what outline</b> (shape). Solutions: use many clusters then merge; or a method that finds arbitrary shapes and handles noise (DBSCAN).</p>`},
{ id: "kmedoids", title: "K-medoids: PAM, CLARA, CLARANS", html: `
<p>K-medoids represents each cluster by its <b>medoid</b>, the most centrally located actual object, so outliers pull it far less.</p>
<figure><img src="img/kmedoids.jpg" alt="K-means vs K-medoids" loading="lazy"><figcaption>Slide 23: K-means vs K-medoids on the same points.</figcaption></figure>
<div class="algo"><b>PAM (Partitioning Around Medoids, 1987)</b><ol><li>Arbitrarily choose k objects as initial medoids.</li><li>Assign each remaining object to the nearest medoid; compute total cost.</li><li>Randomly select a non-medoid O<sub>random</sub>; compute the total cost of swapping a medoid with it.</li><li>Swap if quality improves; loop until no change.</li></ol></div>
<p>PAM works well on small data but <b>does not scale</b>. <b>CLARA</b> (1990): draw multiple samples, run PAM on each, return the best; handles larger data, but efficiency depends on sample size and a good sample clustering may not be good for the whole set. <b>CLARANS</b> (1994): randomized sampling.</p>
<div class="callout ex">In the K-means example above, the medoid of {8, 9, 10, 25} is 9 or 10 (total distance 18 each) <span class="tag add">my calculation</span>, staying in the dense group, while the mean jumps to 13.</div>`},
{ id: "hier", title: "Hierarchical clustering", html: `
<p>Produces <b>nested clusters</b> as a tree, drawn as a <b>dendrogram</b> (records the sequence of merges or splits).</p>
<figure><img src="img/dendro.jpg" alt="Dendrogram" loading="lazy"><figcaption>Slide 29: nested clusters and their dendrogram; the height of each merge is the distance.</figcaption></figure>
<p><b>Advantages:</b> no need to fix the number of clusters (cut the dendrogram where you like); clusters may match meaningful taxonomies (animal kingdom, phylogeny).</p>
<ul><li><b>Agglomerative:</b> start with each point as a cluster; repeatedly merge the closest pair (more popular).</li><li><b>Divisive:</b> start with one cluster; repeatedly split.</li></ul>
<div class="algo"><b>Agglomerative algorithm</b><ol><li>Compute the proximity matrix.</li><li>Let each point be a cluster.</li><li>Repeat: merge the two closest clusters; update the proximity matrix.</li><li>Until one cluster remains.</li></ol>Key operation: the proximity of two clusters.</div>
<p><b>Inter-cluster similarity:</b> MIN (single link), MAX (complete link), group average, distance between centroids, objective-driven (Ward's method uses squared error).</p>
<div class="callout ex"><b>Merging C3 and C4</b> (slide 34; d(C1, C3) = 16, d(C1, C4) = 18): MIN = <b>16</b>, MAX = <b>18</b>, group average = <b>17</b>. Similarly with C5 (17 and 11): MIN 11, MAX 17.</div>
<figure><img src="img/linkage.jpg" alt="MIN MAX group average comparison" loading="lazy"><figcaption>Slide 36: the same six points clustered with MIN, MAX and group average give different nestings.</figcaption></figure>
<table><thead><tr><th></th><th>Strength</th><th>Limitation</th></tr></thead><tbody>
<tr><td>MIN</td><td>Handles non-elliptical shapes</td><td>Sensitive to noise and outliers (chaining)</td></tr>
<tr><td>MAX</td><td>Less susceptible to noise and outliers</td><td>Breaks large clusters; biased to globular clusters</td></tr>
<tr><td>Group average <span class="tag quiz">Quiz</span></td><td>Reduces the effect of extremes</td><td>May overlook the distribution inside clusters</td></tr></tbody></table>`},
{ id: "quiz", title: "Quizzes for this lecture", html: `
<h4>Limitations of K-means <span class="tag quiz">Quiz</span> 0.1 / 0.4</h4>
<ul><li>Q1 big middle cluster + two small: <b>differing sizes</b>. Q2 one spread + two dense: <b>differing density</b>. Q3 interlocking crescents: <b>non-globular shapes</b>.</li>
<li>Q4 solutions: <b>use many clusters then refine/merge</b>; <b>a method that finds arbitrary shapes and handles noise</b>. Not K-medoids-style robustness or hierarchy.</li></ul>
<h4>Compare K-Means and K-Medoids <span class="tag quiz">Quiz</span> 0.35 / 0.5</h4>
<ul><li>K-means with outliers: centroids shift a lot = highly likely; minimal impact = somewhat likely; outliers form own clusters = unlikely; automatically ignored = never.</li>
<li>K-medoids with outliers: medoids don't shift much = highly likely; outliers distort a lot = unlikely; handles outliers better = highly likely; pulls medoid toward them = never.</li>
<li>When is K-means more sensitive: extreme far values = highly likely; outliers close to the mean = somewhat likely; outliers where K-means puts centroids = highly likely; "K-means always less sensitive" = never.</li>
<li>K-medoids handling outliers: more stable = highly likely; pulls medoids from the core = unlikely; stays accurate = highly likely; outliers form own clusters = unlikely.</li>
<li>More sensitive overall: <b>K-means, because it uses the mean</b>. <span class="tag odd">Odd key</span> "pull toward them" = never but "pull from the core" = unlikely.</li></ul>
<h4>Strengths and Limits in Inter-Cluster Similarity <span class="tag quiz">Quiz</span> 3 / 3</h4>
<ul><li>Correct: MIN can merge clusters joined by a few close points (chaining); MAX makes compact clusters but one far point delays merging; group average reduces extremes but may overlook internal distribution; MIN for elongated shapes; MAX for compact clusters. Wrong: "MIN less sensitive to noise", "MAX for irregular shapes", "group average always most accurate".</li>
<li>Animals: MIN may connect two groups through two nearby animals; MAX may split a group because one animal wandered off.</li></ul>`}
  ],
  exam: [
    "K-means complexity O(n·K·I·d); result depends on initialization.",
    "K-means fails on differing sizes, densities and non-globular shapes; outliers drag the mean.",
    "A centroid need not be a data point; a medoid always is.",
    "PAM doesn't scale → CLARA samples, CLARANS randomizes.",
    "MIN: odd shapes but chaining/noise. MAX: robust to noise but biased to globular, breaks big clusters.",
    "Hierarchical needs no k in advance: cut the dendrogram."
  ],
  connections: [
    "Distance measures (L1B) define closeness.",
    "Outliers (L1A) explain K-means vs K-medoids.",
    "SSE returns as an internal validity index (L8)."
  ]
});

/* ---------------- 8 ---------------- */
DM.lectures.push({
  id: "l8", code: "8", sessions: "Sessions 8–9 · part 2", group: "Clustering",
  title: "DBSCAN, SNN, cluster validity and outlier analysis", taught: false,
  summary: "Density-based clustering (DBSCAN, choosing Eps and MinPts), shared nearest neighbor clustering, external/internal/relative validity measures, SSE, BSS, silhouette, and outlier detection.",
  sections: [
{ id: "dbscan", title: "Density-based clustering and DBSCAN", html: `
<p>Each cluster has a higher density of points than outside it. Features: arbitrary shapes, handles noise, one scan, needs density parameters. Approaches: <b>DBSCAN</b> (KDD'96), OPTICS (SIGMOD'99), DENCLUE (KDD'98), CLIQUE (SIGMOD'98).</p>
<ul><li>Density = number of points within radius <b>Eps</b>.</li>
<li><b>Core point:</b> has at least <b>MinPts</b> points within Eps (the slide says "more than"; the Into DBSCAN quiz key says "at least") — interior of a cluster.</li>
<li><b>Border point:</b> fewer than MinPts within Eps, but in the neighborhood of a core point.</li>
<li><b>Noise point:</b> neither core nor border.</li></ul>
<figure><img src="img/dbscan.jpg" alt="DBSCAN core and border points" loading="lazy"><figcaption>Slide 43: MinPts = 4, Eps = 1. Red = core points, blue = border points.</figcaption></figure>
<div class="algo"><b>DBSCAN</b><ol><li>Label every point core, border or noise.</li><li>Eliminate noise points.</li><li>Perform clustering on the remaining points: core points within Eps of each other share a cluster; border points join a neighboring core point's cluster.</li></ol></div>
<p><b>Choosing Eps and MinPts:</b> points in a cluster have their k-th nearest neighbor at roughly the same distance; noise points have it farther. Plot the sorted distance of every point to its k-th nearest neighbor and pick Eps at the sharp rise.</p>
<figure><img src="img/kdist.jpg" alt="Sorted k-distance plot" loading="lazy"><figcaption>Slide 44: sorted k-th nearest neighbor distances; the knee where the curve shoots up is a good Eps.</figcaption></figure>
<p>DBSCAN needs <b>Eps and MinPts, never k</b>, and has no random initialization. Weaknesses: <b>varying densities</b> and <b>high-dimensional data</b>.</p>
<figure><img src="img/q_dbscan_density.jpg" alt="DBSCAN varying density quiz figure" loading="lazy"><figcaption><span class="tag quiz">Quiz</span> A sparse cluster beside a dense one: one Eps cannot fit both → varying densities.</figcaption></figure>`},
{ id: "snn", title: "Shared nearest neighbor (SNN) clustering", html: `
<p><b>SNN graph:</b> the weight of an edge is the number of <b>shared neighbors</b> between two connected vertices.</p>
<figure><img src="img/snn.jpg" alt="SNN graph" loading="lazy"><figcaption>Slide 46: i and j share 4 neighbors, so their SNN edge weight is 4.</figcaption></figure>
<div class="algo"><b>SNN algorithm</b><ol><li>Compute the similarity matrix (e.g. cosine) — a similarity graph.</li><li><b>Sparsify:</b> keep only the k most similar neighbors (k strongest links).</li><li>Construct the <b>shared nearest neighbor graph</b> from the sparsified matrix. (Threshold + connected components here = Jarvis-Patrick.)</li><li>Find the <b>SNN density</b> of each point: the number of points with SNN similarity ≥ Eps (or the sum of SNN similarities of its k nearest neighbors).</li><li>Find core points: SNN density ≥ MinPts.</li><li>Form clusters from core points within Eps of each other.</li><li>Discard noise points (non-core, not within Eps of a core point).</li><li>Assign the remaining points to the nearest core point.</li></ol>Steps 4–8 are DBSCAN.</div>
<p><b>2024 Q&amp;A, definition of density:</b> DBSCAN = number of points within a radius. SNN = (1) sum of SNN similarities of the k nearest neighbors, or (2) the easier version: number of points within a radius given in SNN similarity.</p>
<p><b>Why it helps</b> <span class="tag quiz">Quiz</span>: <b>sparsifying fixes high dimensionality</b> (drops the many meaningless distances). <b>The SNN graph and SNN density fix varying density</b> (shared-neighbor counts are relative, so sparse and dense clusters both look dense to their own members).</p>`},
{ id: "validity", title: "Cluster validity", html: `
<p>"Clusters are in the eye of the beholder", but we evaluate them to avoid finding patterns in noise and to compare algorithms, clusterings and clusters.</p>
<ol><li>Clustering tendency: does non-random structure exist?</li><li>Compare to external class labels.</li><li>Fit to the data without external information.</li><li>Compare two clusterings.</li><li>Determine the correct number of clusters.</li></ol>
<table><thead><tr><th>Index</th><th>Measures</th><th>Example</th></tr></thead><tbody>
<tr><td>External</td><td>Match to externally supplied labels</td><td>Entropy</td></tr><tr><td>Internal</td><td>Goodness without external information</td><td>SSE</td></tr><tr><td>Relative</td><td>Compare two clusterings</td><td>—</td></tr></tbody></table>
<p><b>Correlation of incidence and proximity matrices:</b> incidence entry = 1 if two points share a cluster, else 0. Correlate it with the proximity matrix over the n(n−1)/2 pairs. High correlation = same-cluster points are close. With a <b>distance</b> matrix, a good clustering gives a <b>negative</b> correlation (slide: −0.9235 for well-separated data vs −0.5810 for random data). Not good for density- or contiguity-based clusters.</p>
<figure><img src="img/sse.jpg" alt="SSE vs K" loading="lazy"><figcaption>Slide 58: SSE drops as K grows; the knee estimates the number of clusters.</figcaption></figure>
<div class="fx">Cohesion: SSE = Σ<sub>i</sub> Σ<sub>x ∈ C<sub>i</sub></sub> (x − m<sub>i</sub>)<sup>2</sup> &nbsp; · &nbsp; Separation: BSS = Σ<sub>i</sub> |C<sub>i</sub>| (m − m<sub>i</sub>)<sup>2</sup></div>
<p>m = overall mean, m<sub>i</sub> = cluster mean, |C<sub>i</sub>| = cluster size.</p>
<div class="callout ex"><b>Example</b> <span class="tag add">my addition</span> (K-means result {1, 2, 3}, {8, 9, 10, 25}): overall mean m = 58/7 = 8.286. SSE = 196. BSS = 3 × (8.286 − 2)<sup>2</sup> + 4 × (8.286 − 13)<sup>2</sup> = 118.5 + 88.9 = <b>207.4</b>. Check: SSE + BSS = 403.4 = total sum of squares.</div>
<div class="fx">Silhouette of point i: s = 1 − a/b if a &lt; b &nbsp; (s = b/a − 1 if a ≥ b)</div>
<p>a = average distance from i to points in its own cluster; b = <b>minimum</b> over other clusters of the average distance from i to that cluster's points. Usually between 0 and 1; closer to 1 is better; average over a cluster or the whole clustering.</p>
<div class="callout ex"><b>Example</b> <span class="tag add">my addition</span>: point 2 in {1, 2, 3}, other cluster {8, 9, 10}. a = (1 + 1)/2 = 1; b = (6 + 7 + 8)/3 = 7; s = 1 − 1/7 = <b>0.857</b>.</div>
<figure><img src="img/silhouette.jpg" alt="Silhouette coefficient" loading="lazy"><figcaption>Slide 60: a = within-cluster average distance, b = distance to the nearest other cluster.</figcaption></figure>
<p>Jain and Dubes: validation is "the most difficult and frustrating part of cluster analysis".</p>`},
{ id: "outlier", title: "Outlier analysis", html: `
<p>Outliers: objects dissimilar from the rest (Michael Jordan). Problem: find the top n outliers. Applications: credit card fraud, telecom fraud, medical analysis.</p>
<p><b>Statistical approaches:</b> assume a distribution (e.g. normal) and use discordancy tests depending on the distribution, its parameters and the expected number of outliers. Drawbacks: most tests are single-attribute; the distribution is often unknown; hard to estimate in high dimensions.</p>
<div class="fx">Grubbs' test: G = max |X − X̄| / s; &nbsp; reject H<sub>0</sub> if G &gt; ((N − 1)/√N) · √( t<sup>2</sup><sub>(α/N, N−2)</sub> / (N − 2 + t<sup>2</sup><sub>(α/N, N−2)</sub>) )</div>
<p>Univariate, assumes normality, detects <b>one outlier at a time</b>: remove it and repeat. H<sub>0</sub>: no outlier; H<sub>A</sub>: at least one.</p>
<div class="callout ex"><b>Example</b> <span class="tag add">my addition</span>: 2, 3, 3, 4, 4, 5, 15. Mean 5.143, s = 4.451. G = |15 − 5.143| / 4.451 = <b>2.215</b>; compare with the critical value for N = 7.</div>
<p><b>Likelihood approach:</b> D = (1 − λ) M + λ A, where M is estimated from data and A (anomalies) starts uniform. Move a point to A if it increases the log-likelihood LL<sub>t</sub>(D) = |M<sub>t</sub>| log(1 − λ) + Σ log P<sub>M</sub>(x<sub>i</sub>) + |A<sub>t</sub>| log λ + Σ log P<sub>A</sub>(x<sub>i</sub>).</p>
<table><thead><tr><th>Distance-based approach</th><th>Limitations</th></tr></thead><tbody>
<tr><td>Nearest-neighbor (kNN)</td><td>O(m²); parameter-sensitive; global thresholds fail with widely differing densities</td></tr>
<tr><td>Density-based</td><td>O(m²); parameter-sensitive; hard to pick upper and lower bounds</td></tr>
<tr><td>Clustering-based</td><td>Outliers depend on the number and quality of clusters; the algorithm must suit the data</td></tr></tbody></table>`},
{ id: "quiz", title: "Quizzes for this lecture", html: `
<h4>Into DBSCAN <span class="tag quiz">Quiz</span> 0.3 / 0.4</h4>
<ul><li>Q1 principle: <b>clusters are regions of dense points</b>.</li>
<li>Q2 characteristics: <b>finds arbitrary shapes; not influenced by data order</b>. Wrong: "requires k in advance" (you ticked it), "handles varying densities". <span class="tag odd">Odd key</span> border assignment can depend on order.</li>
<li>Q3 match: not in a cluster and not close to others = noise point; minimum points = MinPts; fewer than MinPts but in a core point's neighborhood = border point; radius = Epsilon; at least MinPts = core point.</li>
<li>Q4 figure: <b>varying densities</b>.</li></ul>
<h4>Overcoming DBSCAN Limits with SNN <span class="tag quiz">Quiz</span> 0.15 / 0.3</h4>
<ul><li>Q1 figure: varying densities.</li><li>Q2 high dimensionality: similarity matrix = somewhat; <b>sparsify = highly relevant</b>; SNN graph = somewhat; SNN density = unrelated.</li>
<li>Q3 varying densities: similarity matrix = somewhat; sparsify = somewhat; <b>SNN graph = highly; SNN density = highly</b>.</li></ul>
<h4>Perception Illusions in Clustering <span class="tag quiz">Quiz</span> 0.3 / 0.4</h4>
<ul><li>Illusion likelihood: K-means very likely; K-medoids somewhat; agglomerative somewhat; DBSCAN unlikely; SNN unlikely.</li>
<li>K-means causes: nearby objects, noise, random init, number of clusters = likely; parameters (eps, minPts) = unlikely.</li>
<li>K-medoids: nearby objects = somewhat; noise = likely; random init = somewhat; number of clusters = likely; parameters = unlikely.</li>
<li>DBSCAN: nearby objects = somewhat; noise = likely; random init = <b>never</b>; number of clusters = <b>never</b>; parameters = likely.</li>
<li>Takeaway: noise is a likely cause for <b>every</b> method; "never" = contradicts the algorithm's definition.</li></ul>`}
  ],
  exam: [
    "Core point = at least MinPts within Eps (quiz key).",
    "DBSCAN needs Eps and MinPts, not k; no random initialization.",
    "DBSCAN struggles with varying densities and high dimensions → SNN.",
    "Sparsify → high dimensionality; SNN graph and density → varying density.",
    "Silhouette: b = minimum average distance to another cluster.",
    "Incidence vs distance-matrix correlation is negative for a good clustering.",
    "Grubbs: univariate, normal, one outlier at a time."
  ],
  connections: [
    "Center-based density (L1B) is DBSCAN's density.",
    "Entropy (L2) is an external validity index.",
    "Outliers (L1A) and K-means sensitivity (L7)."
  ]
});

/* ---------------- 9 ---------------- */
DM.lectures.push({
  id: "l9", code: "9", sessions: "Lab 1 + supplementary", group: "Association rules",
  title: "Frequent patterns and association rules", taught: false, extra: true,
  summary: "Not in the lecture handouts. Covered in Lab 1 (FPGrowth, minSup, Top-K FAE, MaxFPGrowth). Support, confidence and lift are my additions.",
  sections: [
{ id: "why", title: "Why this lecture is here", html: `
<p>The text-mining overview slide lists <b>association rules</b> as a core data-mining task, and Lab 1 section 5.4.2 mines frequent patterns, but no handout teaches it. Everything below the lab summary is <span class="tag add">my addition</span>, kept short.</p>
<p><span class="tag lab">Lab</span> Lab 1 turned each document into a <b>transaction</b> (its set of terms), then ran <b>FPGrowth</b> (PAMI library) with a <b>minimum support (minSup)</b>. Q7 compared <b>Top-K FAE</b> (keep the k most frequent patterns, no threshold) with <b>MaxFPGrowth</b> (only <b>maximal</b> patterns: frequent itemsets with no frequent superset). Lowering minSup finds more patterns and takes longer.</p>`},
{ id: "measures", title: "Support, confidence, lift", html: `
<div class="fx">support(X) = (transactions containing X) / (all transactions)</div>
<div class="fx">confidence(X → Y) = support(X ∪ Y) / support(X) &nbsp; · &nbsp; lift(X → Y) = confidence(X → Y) / support(Y)</div>
<div class="callout ex"><b>Using the transaction table from Lecture 1 (slide 22):</b> T1 {Bread, Coke, Milk}, T2 {Beer, Bread}, T3 {Beer, Diaper}, T4 {Coke, Diaper, Milk}.<br>
{Coke} → {Milk}: support = 2/4 = <b>0.5</b>; confidence = 0.5 / 0.5 = <b>1.0</b>; lift = 1.0 / 0.5 = <b>2.0</b> (buying Coke doubles the chance of Milk).<br>
{Beer} → {Bread}: support 1/4 = 0.25; confidence 0.25 / 0.5 = 0.5; lift 0.5 / 0.5 = <b>1.0</b> (independent).</div>
<p>Lift &gt; 1 = positive association; = 1 independent; &lt; 1 negative.</p>`},
{ id: "algos", title: "Apriori and FP-Growth", html: `
<div class="algo"><b>Apriori</b><ol><li>Find frequent 1-itemsets (support ≥ minSup).</li><li>Join frequent k-itemsets to make (k+1)-candidates; <b>prune</b> any candidate with an infrequent subset (every subset of a frequent itemset is frequent).</li><li>Count support; keep the frequent ones; repeat until none.</li><li>Generate rules from frequent itemsets; keep those above a minimum confidence.</li></ol></div>
<p><b>FP-Growth</b> (used in Lab 1) compresses transactions into an FP-tree and mines it without generating candidates, so it is usually faster than Apriori.</p>`}
  ],
  exam: [
    "Confidence = support(X ∪ Y) / support(X).",
    "Lift = confidence / support(Y); 1 means independent.",
    "Every subset of a frequent itemset is frequent (Apriori pruning).",
    "Lower minSup → more patterns, longer runtime."
  ],
  connections: ["Transaction data (L1A) is the input format.", "Document-term matrix (Lab 1) → transactions."]
});
