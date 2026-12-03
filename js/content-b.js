/* dm2026 portal content, part b: lectures 3, 4, 5 */

/* ---------------- 3 ---------------- */
DM.lectures.push({
  id: "l3", code: "3", sessions: "Sessions 3–4 · part 2", group: "Classification",
  title: "Random forests, Bayes, neural networks, CNN, kNN, SVM", taught: false,
  summary: "Bagging and random forests, Bayes theorem and Naive Bayes, Bayesian networks, ROC/AUC, perceptron and backpropagation, CNN, kNN and SVM.",
  sections: [
{ id: "rf", title: "Bagging and random forests", html: `
<figure><img src="img/bagging.jpg" alt="Bagging diagram" loading="lazy"><figcaption>Slide 40: sample with replacement → train k models → majority vote.</figcaption></figure>
<ul><li><b>Bagging = Bootstrap Aggregating.</b> Bootstrap: create several datasets by sampling <b>with replacement</b> from the training data. Aggregating: combine a committee of trees by <b>majority vote</b>. Goal: <b>reduce variance</b>, make predictions more stable.</li>
<li><b>Random forest</b> (Leo Breiman, 2001) = bagging + <b>random feature selection</b>: at each split, consider only a random subset of features. This deliberately makes trees less similar; <b>less correlated trees → a stronger forest</b>.</li>
<li>Story: mainstream statistics distrusted black-box algorithmic models (hard to interpret, no closed-form elegance). Breiman answered with "Statistical Modeling: The Two Cultures" (2001) and the Random Forests paper (Machine Learning, 2001).</li></ul>`},
{ id: "bayes", title: "Bayes theorem", html: `
<div class="fx">P(C | A) = P(A, C) / P(A) &nbsp; · &nbsp; P(A, C) = P(A | C) P(C)</div>
<div class="fx">P(C | A) = P(A | C) P(C) / P(A)</div>
<p><b>Read P(A | B) as "A, given that B is already known".</b> Whatever follows "if" or "given" goes after the bar.</p>
<div class="callout ex"><b>Slide 45 / Bayes quiz</b> <span class="tag quiz">Quiz</span>: 1% of people have a genetic defect; if a person has it, 90% of tests detect it; 9.6% of tests are false positives. Notation: G = has defect, X = test positive.<br>
P(G) = 0.01 (prior, no condition) · P(X | G) = 0.90 · P(X | not G) = 0.096 · asked: P(G | X).<br>
P(X) = 0.9 × 0.01 + 0.096 × 0.99 = 0.009 + 0.09504 = 0.10404<br>
P(G | X) = 0.009 / 0.10404 = <b>0.0865 ≈ 8.7%</b><br>
Base-rate trap: most positive results come from the 99% without the defect. Thomas Bayes (1702–1761) was mocked; some think he wanted to rebut Hume's argument against miracles.</div>`},
{ id: "nb", title: "Naive Bayes and Bayesian networks", html: `
<p>Treat each attribute and the class as random variables. For a record (A<sub>1</sub>, …, A<sub>n</sub>), choose the class C that maximizes P(C | A<sub>1</sub>…A<sub>n</sub>), which is the same as maximizing P(A<sub>1</sub>…A<sub>n</sub> | C) P(C), since P(A<sub>1</sub>…A<sub>n</sub>) is the same for every class.</p>
<div class="fx">Naive assumption: P(X | C<sub>i</sub>) = Π<sub>k=1..n</sub> P(x<sub>k</sub> | C<sub>i</sub>) &nbsp; → &nbsp; choose C<sub>i</sub> maximizing P(X | C<sub>i</sub>) · P(C<sub>i</sub>)</div>
<p>Pros: easy to implement; good results in most cases. Cons: assumes <b>class-conditional independence</b>; real attributes depend on each other (age, family history, symptoms, disease).</p>
<p><b>Bayesian belief network</b> (Judea Pearl): keep the probabilities, add the relationships. Nodes = variables, edges = direct dependencies, probabilities quantify uncertainty. Each variable depends only on its <b>parents</b>; other dependencies are ignored through conditional independence:</p>
<div class="fx">P(X | C<sub>i</sub>) = Π<sub>k</sub> P(x<sub>k</sub> | Parents(x<sub>k</sub>), C<sub>i</sub>)</div>
<p>Observing evidence updates beliefs, which propagate through the network.</p>
<p><span class="tag lab">Lab</span> Lab 2 compared Naive Bayes with kNN and SVM on emotion classification.</p>`},
{ id: "roc", title: "ROC and AUC", html: `
<ul><li><b>ROC curve:</b> performance across classification thresholds; plots <b>True Positive Rate</b> (TPR) against <b>False Positive Rate</b> (FPR); each point is one threshold.</li>
<li><b>AUC:</b> area under the ROC curve, one summary number. AUC = 1.0 perfect ranking; AUC = 0.5 random ranking.</li>
<li>TPR = TP/(TP + FN) = recall; FPR = FP/(FP + TN) <span class="tag add">my addition</span>.</li></ul>`},
{ id: "nn", title: "Neural networks and backpropagation", html: `
<ul><li><b>Artificial neuron (1943):</b> inputs × weights; output 1 if the weighted sum exceeds a threshold, else 0.</li>
<li><b>Perceptron (1957, Frank Rosenblatt):</b> a learning rule updating weights from classification errors; learns a <b>linear</b> boundary.</li>
<li><b>Minsky and Papert (1969):</b> a single-layer perceptron cannot solve non-linearly-separable problems such as <b>XOR</b>.</li>
<li><b>Backpropagation (1986, Rumelhart, Hinton, Williams):</b> hidden layers; propagate output errors backward; hidden neurons learn internal representations.</li></ul>
<figure><img src="img/nn.jpg" alt="Neural network structure and formulas" loading="lazy"><figcaption>Slide 58: the formulas below, on a network with input, hidden and output layers.</figcaption></figure>
<div class="fx">I<sub>j</sub> = Σ<sub>i</sub> w<sub>ij</sub> O<sub>i</sub> + θ<sub>j</sub> &nbsp; · &nbsp; O<sub>j</sub> = 1 / (1 + e<sup>−I<sub>j</sub></sup>)</div>
<div class="fx">Output unit: Err<sub>j</sub> = O<sub>j</sub>(1 − O<sub>j</sub>)(T<sub>j</sub> − O<sub>j</sub>) &nbsp; · &nbsp; Hidden unit: Err<sub>j</sub> = O<sub>j</sub>(1 − O<sub>j</sub>) Σ<sub>k</sub> Err<sub>k</sub> w<sub>jk</sub></div>
<div class="fx">w<sub>ij</sub> = w<sub>ij</sub> + (l) Err<sub>j</sub> O<sub>i</sub> &nbsp; · &nbsp; θ<sub>j</sub> = θ<sub>j</sub> + (l) Err<sub>j</sub></div>
<p>l = learning rate, T<sub>j</sub> = true target, θ<sub>j</sub> = bias.</p>
<div class="callout ex"><b>Worked example</b> <span class="tag add">my addition (Han &amp; Kamber's textbook example, same formulas)</span>: x = (1, 0, 1), target 1, l = 0.9. Weights w14 = 0.2, w15 = −0.3, w24 = 0.4, w25 = 0.1, w34 = −0.5, w35 = 0.2, w46 = −0.3, w56 = −0.2; biases θ4 = −0.4, θ5 = 0.2, θ6 = 0.1.<br>
<b>Forward:</b> I4 = 0.2 + 0 − 0.5 − 0.4 = −0.7 → O4 = 1/(1+e<sup>0.7</sup>) = <b>0.332</b>. I5 = −0.3 + 0 + 0.2 + 0.2 = 0.1 → O5 = <b>0.525</b>. I6 = (−0.3)(0.332) + (−0.2)(0.525) + 0.1 = −0.105 → O6 = <b>0.474</b>.<br>
<b>Backward:</b> Err6 = 0.474 × 0.526 × (1 − 0.474) = <b>0.1311</b>. Err5 = 0.525 × 0.475 × 0.1311 × (−0.2) = <b>−0.0065</b>. Err4 = 0.332 × 0.668 × 0.1311 × (−0.3) = <b>−0.0087</b>.<br>
<b>Updates:</b> w46 = −0.3 + 0.9 × 0.1311 × 0.332 = <b>−0.261</b>; w56 = −0.2 + 0.9 × 0.1311 × 0.525 = <b>−0.138</b>; w14 = 0.2 + 0.9 × (−0.0087) × 1 = <b>0.192</b>; θ6 = 0.1 + 0.9 × 0.1311 = <b>0.218</b>.</div>
<div class="algo"><b>Training steps</b><ol><li>Initialize weights randomly.</li><li>For each training example: forward propagation (weighted sum, activation); backpropagation (output error, propagate backward, update weights and biases).</li><li>Stop when weight changes fall below a threshold, the misclassification rate falls below a threshold, or a maximum number of iterations is reached.</li></ol></div>
<p><b>Network pruning:</b> one hidden layer with N inputs, h hidden, m outputs has <b>h(N + m)</b> weights (biases not counted). Remove less important connections while keeping performance.</p>
<p><b>Vanishing gradient:</b> gradients shrink as they propagate back through many layers, so early layers learn very slowly; worse with many sigmoid layers. <b>ReLU(x) = max(0, x)</b> helps (AlexNet, 2012).</p>`},
{ id: "cnn", title: "Convolutional neural networks", html: `
<ul><li><b>Neocognitron (1979, Kunihiko Fukushima):</b> inspired by the visual cortex (1959): <b>simple cells</b> respond to local features like edges; <b>complex cells</b> have larger receptive fields, less sensitive to exact position. Hierarchy from simple to complex features; local receptive fields instead of full connections.</li>
<li>1989 LeCun et al.: CNN trained with backprop. 1998 <b>LeNet-5</b>: handwritten digits. 2012 <b>AlexNet</b>: deep CNN on ImageNet with ReLU, GPU training, large labeled data.</li>
<li>Intuition: patterns are small (no need to see the whole image), the same pattern appears in different regions, and a subsampled image still has the patterns with fewer parameters.</li></ul>
<figure><img src="img/cnn.jpg" alt="CNN overview" loading="lazy"><figcaption>Slide 66: convolution → max-pooling → (repeat) → flatten → fully connected → softmax → label.</figcaption></figure>
<figure><img src="img/conv.jpg" alt="Convolution layer" loading="lazy"><figcaption>Slide 67: a 3×3 filter slides over a 5×5 image to make a feature map; CNNs use many filters (different angles).</figcaption></figure>
<div class="callout ex"><b>Convolution (slide 67 numbers):</b> image rows 11100 / 01110 / 00111 / 00110 / 01100, filter 101 / 010 / 101. Multiply element-wise and sum at each position. Top-left window 111 / 011 / 001 against 101 / 010 / 101: (1·1 + 1·0 + 1·1) + (0·0 + 1·1 + 1·0) + (0·1 + 0·0 + 1·1) = 2 + 1 + 1 = 4. Result <b>[4 3 4 / 2 4 3 / 2 3 4]</b> <span class="tag add">my calculation</span>.</div>
<div class="callout ex"><b>Max pooling (slide 69 numbers):</b> 4×4 map 1 3 2 4 / 2 2 1 3 / 5 7 6 8 / 3 6 5 7, 2×2 regions → max of each: <b>[3 4 / 7 8]</b> <span class="tag add">my calculation</span>. Keeps the strongest response, shrinks the map, less sensitive to small shifts.</div>
<p><b>Flatten:</b> turn the pooled maps into one vector for the fully connected layers. The 2000s breakthrough needed fast GPU implementations.</p>`},
{ id: "other", title: "Domingos's lessons, kNN and SVM", html: `
<p><b>Pedro Domingos, "A few useful things to know about machine learning" (2012):</b> learning = representation + evaluation + optimization; feature engineering is the key; learn many models, not just one; representable does not imply learnable; correlation does not imply causation.</p>
<p>Other methods named: kNN, case-based reasoning, genetic algorithms, rough sets, fuzzy sets, SVM.</p>
<div class="algo"><b>k-nearest neighbor</b> (non-parametric, instance-based: similar objects have similar outcomes)<ol><li>Compute the distance from the new instance to the training instances.</li><li>Find the k nearest neighbors.</li><li>Check their labels.</li><li>Assign the majority class.</li></ol></div>
<p><b>kNN for recommendation:</b> represent users by ratings; measure user similarity; find the k most similar users; recommend items they liked.</p>
<p><b>SVM:</b> many boundaries may separate the training data; SVM picks the one with the <b>largest margin</b> (distance from boundary to the nearest points). The nearest points that define it are the <b>support vectors</b>. Handles linear and non-linear classification.</p>
<p><span class="tag lab">Lab</span> Lab 2: kNN, SVM and Naive Bayes on TF-IDF and embedding features; MLP in section 7.</p>`},
{ id: "quiz", title: "Quizzes for this lecture", html: `
<h4>Bayes Theorem Example <span class="tag quiz">Quiz</span> 0 / 0.4</h4>
<ul><li>"1% have the defect" = <b>P(G) = 1%</b>. "If the person has it, 90% detected" = <b>P(X | G) = 90%</b>. "9.6% false positives" = <b>P(X | not G) = 9.6%</b>. "Given positive, chance of defect" = <b>P(G | X)</b>.</li></ul>
<h4>Limitations of Neural Networks <span class="tag quiz">Quiz</span> 0.13 / 0.3</h4>
<ul><li>Q1 common: <b>hard to interpret, need lots of labeled data, computationally expensive</b>. Not "only for images", not "always need manual feature engineering".</li>
<li>Q2 data/generalization: <b>overfitting on small or imbalanced data; can't generalize to a different distribution; hard to detect/correct mislabeled or noisy data</b>. Not "weak vulnerability to irrelevant features", not "can't learn non-linear relationships".</li>
<li>Q3 deployment: <b>specialized hardware; high compute and energy cost; latency in time-critical apps</b>. Not "must retrain from scratch" (fine-tuning exists), not "can't transfer across hardware".</li></ul>
<h4>Why Convolutional Neural Networks? <span class="tag quiz">Quiz</span> 0 / 0.3 (unanswered)</h4>
<ul><li>Q1 NN challenges CNNs address: <b>poor spatial locality; manual feature engineering for images; too many parameters in fully connected nets</b>. Not interpretability.</li>
<li>Q2 fully connected limits reduced: <b>large input dimensionality; sensitivity to small shifts; difficulty extracting hierarchical features; high training-data needs</b>. Not bias in training data.</li>
<li>Q3 helpful CNN properties: <b>the same filter detects a feature anywhere (weight sharing); filters learn edges and textures automatically</b>. Not long-range sequence dependencies (that is attention/RNN); CNNs don't remove bias.</li></ul>
<h4>After-Class Exercises of 10/12/2026 <span class="tag quiz">Quiz</span> 0.2 / 0.2</h4>
<ul><li>With limited data, neural networks <b>have the potential to memorize the data rather than generalize</b>. Not: always outperform traditional ML, better interpretability than decision trees, less computational power.</li>
<li>Match: classifies a cat correctly but can't explain why → <b>black-box nature</b>; trained on cat images, calls all four-legged animals cats → <b>overfitting</b>; a smartphone struggling to run a deep model in real time → <b>high computational requirements</b> (option text cut off as "High computational re…").</li></ul>
<h4>Classification and Life Philosophy <span class="tag quiz">Quiz</span> 0.2 / 0.5</h4>
<p class="small muted">The professor notes these are intentionally open, and the keys are his own perceptions.</p>
<ul><li>"Memorization and imitation do not equate to true ability" → <b>limitation of accuracy; overfitting problems in classification</b>. Not greedy algorithm (you ticked it), not information gain.</li>
<li>"Patience is the key" → <b>data preparation; convolutional neural network</b>. Not greedy algorithm, not Naive Bayes.</li>
<li>"Aging is not 'lost youth' but a new stage of opportunity and strength" → <b>perceptrons</b> only. Not CNN or kNN (you ticked both), not test of significance.</li>
<li>"We learn wisdom from failure much more than from success…" → <b>backpropagation; data preparation</b>. Not Naive Bayes, not random forest.</li>
<li>Voltaire, "Those who can make you believe absurdities can make you commit atrocities" → NN limitations: <b>susceptibility to biased or misleading training data; tendency to overfit patterns without true understanding</b>. Not scaling difficulty, not computational cost.</li></ul>`}
  ],
  exam: [
    "P(A | B): the given/if part goes after the bar.",
    "Bayes base rate: a 90%-accurate test can still give only ~8.7% chance of disease.",
    "Random forest = bagging + random feature subset at each split → less correlated trees.",
    "A single perceptron cannot learn XOR.",
    "Vanishing gradient is worse with sigmoid; ReLU helps.",
    "CNN = local receptive fields + weight sharing + pooling.",
    "h(N + m) counts weights only, not biases."
  ],
  connections: [
    "Backprop and softmax → CBOW and Transformers (L4, L5).",
    "kNN uses the distance measures of L1B; suffers from the curse of dimensionality.",
    "CNN locality vs attention's long-range links (L5)."
  ]
});

/* ---------------- 4 ---------------- */
DM.lectures.push({
  id: "l4", code: "4", sessions: "Sessions 5–7 · part 1", group: "Text Mining",
  title: "NLP basics, text representation and information extraction", taught: false,
  summary: "Communication and syntax, the NLP pipeline, segmentation, POS tagging, stemming, bag of words, TF-IDF, Word2Vec (CBOW, skip-gram), NER, co-reference and relation extraction.",
  sections: [
{ id: "lang", title: "Language, communication and parsing", html: `
<ul><li>Language = the method of human communication. <b>Claude Shannon:</b> the fundamental problem of communication is reproducing at one point, exactly or approximately, a message selected at another point.</li>
<li><b>Noam Chomsky, Syntactic Structures (1957):</b> a language is a set (finite or infinite) of sentences, each finite in length, built from a finite set of elements → makes computational processing possible. Language structure is biologically determined; all languages share structures; innate <b>Universal Grammar</b> → potential for a universal language model.</li>
<li><b>Parsing:</b> deciding whether a string of tokens can be generated by a grammar (lexical analyzer → tokens → parser → parse tree).</li></ul>
<p><b>NLP pipeline</b> on "This is the best thing happened in my life":</p>
<ol><li><b>Lexical analysis</b> (辭彙分析) → POS tagging (詞性標註): Det, Verb, Det, Adj, N …</li><li><b>Syntactic analysis</b> (句法分析, parsing): noun phrase, prep phrase, sentence.</li><li><b>Semantic analysis</b> (語意分析): Happened(t1, t2, m1).</li><li><b>Inference</b> (推理): Happy(x) if Happened(t1, "the best", m1).</li></ol>
<p>NLP → NLU (2014): tasks include ASR, POS, parsing, NER, co-reference, text categorization, sentiment, relation extraction, semantic parsing, NLI, QA, dialogue, summarization, translation, TTS.</p>`},
{ id: "tech", title: "NLP techniques: segmentation, POS, stemming", html: `
<ul><li><b>Word segmentation:</b> some languages have no explicit word boundaries ("這地面積還真不小", "人体内存在很多微生物", Japanese). Tools: <b>Jieba</b>, <b>CKIP</b> (Sinica), or statistics.</li>
<li><b>POS tagging:</b> assign a part of speech to each word; tag sets vary (e.g. Happy_A Easter_N vs (JJ) Happy (NNP) Easter).</li>
<li><b>Stemming:</b> reduce inflected/derived words to a root for more accurate word statistics. Porter stemmer: "AI is poised to start an equally large transformation on many industries" → "AI is pois to start an equal larg transform on mani industry".</li>
<li>Also: syntactic parsing, named entity extraction, co-reference resolution, text categorization.</li></ul>`},
{ id: "bow", title: "Vector space model (bag of words) and TF-IDF", html: `
<p>Represent each object by a <b>term vector</b>: each term is a dimension, its value is the term's importance. Word order is ignored, so "The teacher criticized the student" = "The student criticized the teacher". Usually used with N-gram features.</p>
<div class="fx">tf<sub>ij</sub> = n<sub>ij</sub> / Normalization &nbsp; (sum of all term counts, max frequency, or anything that puts tf in [0, 1])</div>
<div class="fx">BM25 variant: tf<sub>ij</sub> = n<sub>ij</sub> (k + 1) / (n<sub>ij</sub> + k), &nbsp; k usually 1.2</div>
<div class="fx">idf<sub>i</sub> = log( N / df<sub>i</sub> ) + 1 &nbsp; · &nbsp; weight = tf × idf</div>
<p>n<sub>ij</sub> = count of term i in description j; N = number of documents; df<sub>i</sub> = documents containing term i. <b>IDF scales down common terms</b> (stop words: the, a, of, to, and).</p>
<div class="callout ex"><b>Example</b> <span class="tag add">my addition</span> (log base 10; the slide does not fix the base): d1 = "data mining finds patterns", d2 = "text mining uses text", d3 = "data cleaning before mining". N = 3.<br>
idf(mining) = log(3/3) + 1 = <b>1.000</b> (in every document) · idf(data) = log(3/2) + 1 = <b>1.176</b> · idf(text) = log(3/1) + 1 = <b>1.477</b><br>
tf(text, d2) = 2/4 = 0.5 → tf-idf = 0.5 × 1.477 = <b>0.739</b>: "text" is the most distinctive word of d2.</div>
<div class="callout ex"><b>BM25 saturation</b> <span class="tag add">my calculation</span>, k = 1.2: n = 1 → 1.000; n = 3 → 1.571; n = 10 → 1.964. Repeating a word helps less and less (it can never exceed k + 1 = 2.2).</div>
<p><span class="tag lab">Lab</span> Lab 2 section 3 built BoW and TF-IDF vectors and used cosine similarity for retrieval.</p>`},
{ id: "w2v", title: "Word2Vec", html: `
<p><b>Limits of bag of words:</b> no semantic relationship between words; sparsity (huge dimensions); curse of dimensionality.</p>
<p><b>Intuition:</b> context represents semantics ("A medical doctor … uses medicine to treat illness" — the surrounding words describe a doctor). Hypothesis: simpler models trained on more data give better word representations. <b>Mikolov et al., 2013.</b> Two models, both a neural network that learns word-vector weights.</p>
<figure><img src="img/onehot.jpg" alt="One-hot encoding" loading="lazy"><figcaption>Slide 23: integer encoding (1, 2, 3, 4) falsely implies 4 &gt; 2; one-hot uses a single 1 per word.</figcaption></figure>
<ul><li><b>CBOW (continuous bag of words):</b> predict the <b>target word from its context</b>. Window 2 on "I am eating good pizza now": ([I, am, good, pizza], eating).</li>
<li><b>Skip-gram:</b> the reverse: predict the <b>context from the target</b>. Advantages: captures <b>rare words</b> and semantic similarity (synonyms like intelligent / smart have similar contexts).</li></ul>
<div class="callout ex"><b>Hidden layer = word vector (slide 22):</b> input one-hot 1×6 = 000001 (the word "I"), W is 6×3. Multiplying a one-hot vector by W simply <b>selects one row of W</b>: 000001 × W = the 6th row = <b>[0.2, 0.13, 0.23]</b>. That row is the word's vector; training updates W by backprop through a softmax output.</div>
<p><span class="tag lab">Lab</span> Lab 2 section 4 trained Word2Vec, Doc2Vec and <b>FastText</b> (subword n-grams handle misspellings and unseen words).</p>`},
{ id: "ie", title: "NER, co-reference and relation extraction", html: `
<p><b>Named entity recognition:</b> <b>find</b> (exact span) and <b>classify</b> (category) every named mention. "Apple released a new product. The company expects it to sell well. I bought an apple while visiting New York. It was delicious." → Apple: Organization; New York: Location (the fruit "apple" is not an entity).</p>
<table><thead><tr><th>Era</th><th>NER approach</th></tr></thead><tbody>
<tr><td>1990s rule-based</td><td>Dictionaries, name lists, regular expressions, contextual rules</td></tr>
<tr><td>Late 1990s–2000s ML</td><td>Annotated data, features (words, POS, context), models such as CRF</td></tr>
<tr><td>2010s–now</td><td>Deep learning, pretrained language models, LLM-based extraction</td></tr></tbody></table>
<p><b>Co-reference resolution:</b> (1) identify mentions (Apple, a new product, The company, it, I, an apple, New York, It); (2) decide which refer to the same entity (Apple = The company; a new product = it; an apple = It); (3) group them into entity clusters.</p>
<p><b>Relation extraction approaches</b> (the slide titled "Co-reference Resolution Approaches" actually lists these): hand-written patterns; supervised ML; semi-supervised / unsupervised: bootstrapping (seeds), distant supervision, unsupervised learning from the web.</p>
<p><b>Hearst patterns (1992) for IS-A:</b> "Y such as X", "such Y as X", "X or other Y", "X and other Y", "Y including X", "Y, especially X".</p>
<div class="algo"><b>Bootstrapping</b><ol><li>Gather seed pairs with relation R, e.g. &lt;Mark Twain, Elmira&gt;.</li><li>Find sentences containing the pairs ("Mark Twain is buried in Elmira, NY").</li><li>Generalize the context into patterns ("X is buried in Y", "The grave of X is in Y", "Y is X's final resting place").</li><li>Use the patterns to find new pairs; iterate.</li></ol></div>
<p>Seeds can come from <b>Wikipedia infoboxes</b>.</p>`},
{ id: "quiz", title: "Quizzes for this lecture", html: `
<h4>Problems of Communication <span class="tag quiz">Quiz</span> 0.13 / 0.3</h4>
<ul><li>Q1 "What limitations can CNN address?" can mean: <b>CNN the broadcaster discussing issues, the cable news network addressing constraints, and the convolutional neural network</b>. Not "CNN highlights its own shortcomings".</li>
<li>Q2 why many readings: <b>all four</b>: a word has many meanings, context not specified, people bring their own background, sentence can be parsed different ways.</li>
<li>Q3 factors for intended meaning: <b>context, syntax, intent</b>. Not length, complexity or diversity.</li></ul>
<h4>Addressing BOW Limitations with Word2Vec <span class="tag quiz">Quiz</span> full marks</h4>
<ul><li>Q1 BOW limits Word2Vec fixes: <b>high dimensionality, no semantic meaning, lost context between adjacent words</b>. Not misspellings (that is FastText).</li>
<li>Q2 why Word2Vec over TF-IDF: <b>denser representation, semantic relationships</b>.</li>
<li>Q3 match: semantic relationships, continuous vector space, context through surrounding words = <b>Word2Vec</b>; discrete high-dimensional entities, each word independent, fails to capture semantics = <b>BOW</b>.</li></ul>
<h4>After Class Exercises of 10/19 <span class="tag quiz">Quiz</span> 0.6 / 1</h4>
<ul><li>Directly uses word frequency in a document → <b>BOW</b>. Represents words as vectors based on their context in sentences → <b>Word2Vec</b>. Usually results in sparse vectors → <b>BOW</b> (you picked Word2Vec). Can capture word analogies → <b>Word2Vec</b> (you picked BOW). Does not capture the order of words or semantics → <b>BOW</b>.</li>
<li>Why: BOW gives one dimension per vocabulary word, mostly zeros (sparse). Word2Vec's dense vectors support analogies like king − man + woman ≈ queen <span class="tag add">my example</span>.</li></ul>`}
  ],
  exam: [
    "Bag of words ignores order: 'teacher criticized student' = 'student criticized teacher'.",
    "IDF = log(N/df) + 1 on these slides; a word in every document gets the minimum weight.",
    "CBOW: context → target. Skip-gram: target → context; better for rare words.",
    "One-hot × W selects a row: that row is the word vector.",
    "FastText (not Word2Vec) handles misspellings via subwords.",
    "NER = find the span + classify the type."
  ],
  connections: [
    "Curse of dimensionality (L1A) → why dense embeddings.",
    "Cosine similarity (L1B) → document retrieval and RAG (L5).",
    "Backprop/softmax (L3) → CBOW training.",
    "BM25 → hybrid retrieval in RAG (L5)."
  ]
});

/* ---------------- 5 ---------------- */
DM.lectures.push({
  id: "l5", code: "5", sessions: "Sessions 5–7 · part 2", group: "Text Mining",
  title: "Language models, Transformers, BERT, GPT and RAG", taught: false,
  summary: "Pre-train then fine-tune, the model timeline, RNN, attention, Transformer, BERT, GPT-3, InstructGPT, scale and cost, hallucination, RAG, Socratic prompting and AI-effects studies.",
  sections: [
{ id: "lm", title: "Language models and the timeline", html: `
<p>Trend: a <b>universal representation</b> across domains and problems, pre-trained once and transferred with little adaptation. A language model <b>predicts the most probable next word given the previous words</b>, learning syntax and semantics. Stage 1: unsupervised pre-training. Stage 2: fine-tuning with labeled data.</p>
<table><thead><tr><th>Year</th><th>Model</th><th>Key idea</th></tr></thead><tbody>
<tr><td>2016</td><td>fastText (Facebook)</td><td>Efficient word representations and sentence classification</td></tr>
<tr><td>2017</td><td>Transformer (Google)</td><td>"Attention Is All You Need"</td></tr>
<tr><td>2018</td><td>GPT (OpenAI), ELMo (AllenNLP)</td><td>Unsupervised pre-training; deep contextualized representations</td></tr>
<tr><td>2019</td><td>BERT, XLNet, XLM, RoBERTa</td><td>Bidirectional pre-training; generalized autoregressive; cross-lingual; robustly optimized BERT</td></tr>
<tr><td>2020</td><td>GPT-3, Turing-NLG, <b>PEGASUS</b></td><td>Few-shot learning; 78 layers; <b>gap-sentence generation for abstractive summarization</b></td></tr>
<tr><td>2021</td><td>Switch Transformers</td><td>Mixture of Experts</td></tr>
<tr><td>2022</td><td>ChatGPT</td><td>Instruction tuning, human feedback</td></tr>
<tr><td>2023</td><td>Llama 2, Gemini</td><td>Open weights; natively multimodal</td></tr>
<tr><td>2024</td><td>GPT-4o</td><td>Real-time multimodal</td></tr>
<tr><td>2025</td><td>DeepSeek-R1</td><td>Open-weight reasoning via reinforcement learning</td></tr></tbody></table>
<p>2025–2026 trend: reasoning, multimodal and agentic AI.</p>`},
{ id: "rnn", title: "Recurrent neural networks", html: `
<figure><img src="img/rnn.jpg" alt="RNN unfolded" loading="lazy"><figcaption>Slide 46: x<sub>t</sub> input, s<sub>t</sub> hidden state (memory), o<sub>t</sub> output; the same U, V, W at every step.</figcaption></figure>
<p>Designed for language models: sequential information where inputs depend on each other; memory in the hidden layer.</p>
<p><b>Training:</b> feed a big corpus; at each step t predict the probability distribution of the next word; loss = <b>cross-entropy</b> between prediction and the true next word; average over the corpus.</p>
<table><thead><tr><th>RNN advantages</th><th>RNN disadvantages</th></tr></thead><tbody>
<tr><td>Any input length; uses information from many steps back; model size doesn't grow with input; same weights every step</td><td>Recurrent computation is slow; in practice hard to access information from many steps back</td></tr></tbody></table>`},
{ id: "attn", title: "Attention and the Transformer", html: `
<p><b>Attention:</b> how strongly one element is correlated with others. "The animal didn't cross the street because <b>it</b> was too tired" — attention links "it" to "animal".</p>
<p><b>Self-attention (2016):</b> constant path length between any two positions; multiplicative interactions.</p>
<figure><img src="img/transformer.jpg" alt="Transformer encoder decoder stacks" loading="lazy"><figcaption>Slide 51: stacks of encoders and decoders ("Are you hungry?" → "你餓嗎？").</figcaption></figure>
<ul><li><b>Encoder</b> = self-attention layer + feed-forward network. Self-attention lets the encoder look at other words in the input.</li>
<li><b>Decoder</b> = self-attention + <b>encoder-decoder attention</b> (focus on the right place in the input) + feed-forward.</li>
<li>Attention weights are initialized randomly and adjusted in training.</li>
<li><b>Multi-head:</b> several weight sets, each randomly initialized, capture different aspects of the input.</li></ul>
<div class="fx">Attention(Q, K, V) = softmax( Q K<sup>T</sup> / √d<sub>k</sub> ) V</div>
<figure><img src="img/attention.jpg" alt="Scaled dot-product and multi-head attention" loading="lazy"><figcaption>Slide 53: scaled dot-product attention and multi-head attention.</figcaption></figure>`},
{ id: "bert", title: "BERT", html: `
<p><b>Motivation:</b> a left-to-right Transformer language model is unidirectional. <b>BERT = Bidirectional Encoder Representations from Transformers</b> trains a deep bidirectional model. <b>Uses only the encoder.</b></p>
<table><thead><tr><th></th><th>BERT BASE</th><th>BERT LARGE</th></tr></thead><tbody>
<tr><td>Layers (Transformer blocks)</td><td>12</td><td>24</td></tr><tr><td>Hidden size</td><td>768</td><td>1024</td></tr><tr><td>Self-attention heads</td><td>12</td><td>16</td></tr></tbody></table>
<p><b>Input:</b> WordPiece tokens (playing → [play] [##ing]); <b>[CLS]</b> at the start, used for classification; <b>[SEP]</b> at sentence ends, separates inputs. Embeddings: token + segment + position.</p>
<figure><img src="img/mlm.jpg" alt="Masked LM" loading="lazy"><figcaption>Slide 64: mask 15% of tokens and predict them from the output at the masked positions.</figcaption></figure>
<ul><li><b>Task 1, Masked LM (cloze, 克漏字):</b> mask 15% of tokens at random. Of those: <b>80%</b> → [MASK] (my dog is [MASK]); <b>10%</b> → random word (my dog is apple, to learn to spot unreasonable words); <b>10%</b> → unchanged (my dog is hairy, to see actual observations).</li>
<li><b>Task 2, Next Sentence Prediction:</b> 50% of the time B really follows A (IsNext), 50% B is random (NotNext). For QA and natural language inference. Final model reaches 97–98% on this task.</li>
<li><b>GLUE:</b> MNLI (entailment / contradiction / neutral), RTE, QQP and MRPC (semantic equivalence), QNLI (does the paragraph contain the answer), STS-B (similarity). BERT LARGE beats BASE on all tasks, even small ones.</li></ul>`},
{ id: "gpt", title: "GPT-3, InstructGPT and scale", html: `
<ul><li><b>GPT-3</b> (Generative Pre-trained Transformer 3): "Language Models are Few-Shot Learners". Learns a task from a few examples in the prompt; generated news articles hard to tell from human ones.</li>
<li><b>InstructGPT (NeurIPS 2022):</b> the alignment problem: predicting tokens ≠ following intent (hallucinations, toxic or irrelevant output). Solution: <b>RLHF</b> in three stages: (1) supervised fine-tuning on human demonstrations; (2) reward model trained on human-ranked outputs; (3) PPO reinforcement learning to maximize reward. Finding: <b>alignment &gt; scale</b>: 1.3B InstructGPT beat 175B GPT-3; less toxic and hallucinatory (3H alignment). Set the standard RLHF framework.</li>
<li><b>Cost of scale:</b> GPT-3 has 175 billion parameters, needs ~700 GB memory, used 3640 petaflop/s-days to train (~2–12 million USD), trained on 45 TB (~45 million books; one a day would take 120,000 years).</li>
<li><b>Hyung Won Chung ("Don't teach. Incentivize."):</b> human-designed structure bottlenecks at scale; long-term gains look bad short-term; compute gets cheaper faster than research improves; give machines freedom to learn; unlearn outdated intuitions; newcomers can surpass experienced peers.</li></ul>`},
{ id: "halluc", title: "Hallucination, RAG and prompting", html: `
<p><b>Why LMs hallucinate (OpenAI):</b> "not a bug, a feature". Models are "taught for the test" and the test rewards guessing: "The answer is X!" scores better than "I don't know". Leaderboards rank by accuracy with binary grading and no IDK credit, so higher accuracy can come with a higher hallucination rate.</p>
<p><b>RAG (Retrieval-Augmented Generation):</b> retrieve relevant evidence before generating. Pipeline: <b>Retrieve</b> chunks from a knowledge base → <b>Augment</b> the prompt with them → <b>Generate</b> a grounded answer. Fixes hallucination and outdated or irrelevant answers.</p>
<p><b>Hybrid retrieval:</b> sparse BM25 (keyword match) + dense embeddings (semantic similarity) → fuse → <b>rerank</b> → LLM generation.</p>
<p><b>Socratic prompting (Edward Y. Chang):</b> definition, generalization, induction, elenchus, hypothesis elimination, maieutics, dialectic, recollection, irony, analogy.</p>
<ul><li><b>Method of definition:</b> ask for the conclusion, the issue, the most important outcome, then the supporting reasons.</li>
<li><b>Method of elenchus:</b> cross-examine: evidence for each reason, its type (theory, opinion, statistics, claim from other sources), and rate validity and credibility 1–10.</li>
<li><b>Method of dialectic:</b> generate counterarguments and rival reasons, validate, aggregate scores.</li></ul>
<p><b>How AI affects us:</b> "Your Brain on ChatGPT" (MIT, 2025): over four months, the LLM group did worse than brain-only on neural, linguistic and scoring measures; Brain-to-LLM showed higher connectivity than LLM-to-Brain. "LLMs can get brain rot" (2025): training on junk data (popular short tweets; superficial "WOW" tweets) harms models. Sycophantic AI (Science, 2026) decreases prosocial intentions and promotes dependence.</p>
<p><span class="tag lab">Lab</span> Lab 2 section 8: retrieval quality and a RAG pipeline.</p>`},
{ id: "quiz", title: "Quizzes for this lecture", html: `
<h4>Comparing RNN and Transformer <span class="tag quiz">Quiz</span> 0.57 / 0.6</h4>
<ul><li>Strictly in order: <b>RNN</b>. Connects "This" to "theater" in one step: <b>Transformer</b>. Struggles with long-range: <b>RNN</b>. All words at once on a GPU: <b>Transformer</b>.</li>
<li>Q5 correct: Transformers directly compute relevance between words; RNNs rely on sequential memory, not pairwise attention; Transformers replace recurrence with self-attention. Wrong: "RNNs compute attention across all words at once" (you ticked it).</li>
<li>Q6 why Transformers scale: parallel processing; any pair connected directly. Not fewer parameters, not "unaffected by length" (cost grows with n²).</li></ul>
<h4>Designs of BERT <span class="tag quiz">Quiz</span> 0.2 / 0.4</h4>
<ul><li>Q1 principles in BERT's input: <b>lexical analysis and stemming</b> (WordPiece ≈ stemming). <span class="tag odd">Odd key</span> word segmentation was marked wrong.</li>
<li>Q2 why [CLS]/[SEP]: <b>BERT is bidirectional; need to segment sentences; learn inference (NSP); [CLS] is the aggregate representation</b>.</li>
<li>Q3 purpose of 80/10/10: <b>all four</b>: prevent overfitting, inference improves with practice, test with context, create more examples.</li>
<li>Q4 captures context, sense and role ("Buffalo buffalo…", "校服上除了校徽別別別的"): <b>RNN, BERT</b>. Not TF-IDF or Word2Vec (one fixed vector per word).</li></ul>
<h4>After Class Exercises 11/02 <span class="tag quiz">Quiz</span> 0.57 / 0.6</h4>
<ul><li>Introduced attention: Transformers. Uses attention: all three. Pre-trained then fine-tuned: <b>all three</b> (you missed Transformers). Human-like text: GPT-3. Bidirectional: BERT. Stacked layers: all three.</li></ul>
<h4>Understanding the Source of LLMs' Abilities <span class="tag quiz">Quiz</span> 0.03 / 0.2</h4>
<ul><li>Correct sources: large diverse internet text; human-feedback fine-tuning; many parameters; massive compute and algorithms; statistical pattern recognition; money invested. Wrong: "human-like cognitive reasoning embedded", "inherent understanding of language".</li>
<li>Top 3: <b>large diverse data, many parameters, massive compute and algorithms</b>.</li></ul>
<h4>NLP and Life Philosophy <span class="tag quiz">Quiz</span> 0.45 / 0.6</h4>
<ul><li>"We all perceive the world differently" → <b>multi-headed attention</b>. "Organizing is what you do before you do something" → <b>syntactic structures</b>. "Change the eyes which see reality" → <b>CNN and PEGASUS</b>. "Wisdom comes from the journey" → <b>Word2Vec</b>. "Eliminate the unnecessary so the necessary may speak" → <b>PEGASUS</b>. Freud's "illusions save us pain" → hallucination because <b>the LLM generates plausible answers to gain higher user satisfaction</b>.</li></ul>`}
  ],
  exam: [
    "BERT = encoder only, bidirectional. GPT = generative (decoder-style).",
    "MLM: 15% of tokens; of those 80% [MASK], 10% random, 10% unchanged.",
    "NSP: 50% real next sentence, 50% random.",
    "Transformers: parallel, any pair in one step, cost grows with n².",
    "Alignment > scale: 1.3B InstructGPT beat 175B GPT-3.",
    "Hallucination: evaluation rewards guessing over 'I don't know'.",
    "LLM abilities = data + parameters + compute (+ RLHF, statistics), not understanding."
  ],
  connections: [
    "Word2Vec gives one vector per word; BERT gives context-dependent vectors.",
    "BM25 (L4) + embeddings → hybrid RAG retrieval.",
    "Attention ↔ GAT attention over graph neighbors (L6)."
  ]
});
