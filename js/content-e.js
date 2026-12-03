/* dm2026 portal content, part e: lecture 9 = session 10 association rules (replaces the old lab-only page; same id "l9" so saved progress still matches) */

DM.lectures.push({
  id: "l9", code: "9", sessions: "Session 10 + Lab 1", group: "Association Rules",
  title: "Association rules, Apriori and FP-Growth", taught: false,
  summary: "Frequent itemsets, support and confidence, causality vs co-occurrence, Apriori and its improvements, maximal and closed itemsets, FP-Growth, interestingness measures (lift, interest, PS, φ), multilevel and quantitative rules, and weighted items.",
  sections: [
{ id: "basics", title: "Itemsets, support and confidence", html: `
<p><b>Association rule mining:</b> given a set of transactions, find rules that predict the occurrence of an item based on the occurrences of other items in the transaction. Examples: {Diaper} → {Beer}, {Milk, Bread} → {Eggs, Coke}, {Beer, Bread} → {Milk}.</p>
<table><thead><tr><th>TID</th><th>Items (market-basket transactions)</th></tr></thead><tbody>
<tr><td>1</td><td>Bread, Milk</td></tr><tr><td>2</td><td>Bread, Diaper, Beer, Eggs</td></tr><tr><td>3</td><td>Milk, Diaper, Beer, Coke</td></tr><tr><td>4</td><td>Bread, Milk, Diaper, Beer</td></tr><tr><td>5</td><td>Bread, Milk, Diaper, Coke</td></tr></tbody></table>
<ul><li><b>Itemset:</b> a collection of one or more items, e.g. {Milk, Bread, Diaper}. A <b>k-itemset</b> contains k items.</li>
<li><b>Support count σ:</b> frequency of occurrence of an itemset. σ({Milk, Bread, Diaper}) = <b>2</b> (TIDs 4 and 5).</li>
<li><b>Support s:</b> fraction of transactions that contain the itemset. s({Milk, Bread, Diaper}) = 2/5 = <b>0.4</b>.</li>
<li><b>Frequent itemset:</b> support ≥ a <b>minsup</b> threshold.</li>
<li><b>Association rule X → Y:</b> X and Y are itemsets, e.g. {Milk, Diaper} → {Beer}.</li></ul>
<div class="fx">s(X → Y) = σ(X ∪ Y) / N &nbsp; · &nbsp; c(X → Y) = σ(X ∪ Y) / σ(X)</div>
<p>Support = fraction of transactions containing both X and Y. Confidence = how often items in Y appear in transactions that contain X.</p>
<div class="callout ex"><b>Slide 5 example (blank on the slide):</b> {Milk, Diaper} → {Beer}. σ(Milk, Diaper, Beer) = 2 (TIDs 3, 4); σ(Milk, Diaper) = 3 (TIDs 3, 4, 5).<br>
s = 2/5 = <b>0.4</b> · c = 2/3 = <b>0.67</b> <span class="tag add">my calculation</span></div>
<p><b>Notation trap:</b> "X ∪ Y" here means the itemset containing <i>both</i> X and Y (the transaction must contain all items), not "X or Y".</p>`},
{ id: "causality", title: "Causality vs co-occurrence", html: `
<table><thead><tr><th>Causality</th><th>Co-occurrence</th></tr></thead><tbody>
<tr><td>The relation of cause and effect</td><td>To appear together in sequence or simultaneously</td></tr></tbody></table>
<p><b>Association rules describe co-occurrence, not causality</b> <span class="tag quiz">Quiz</span>. {Diaper} → {Beer} says the items appear together, not that diapers cause beer purchases. Establishing causality needs additional evidence.</p>
<p>Classic example <span class="tag quiz">Quiz</span>: ice cream sales and drowning incidents rise together (both driven by hot weather), so they co-occur without one causing the other.</p>`},
{ id: "task", title: "The mining task and why it is expensive", html: `
<p>Given transactions T, find all rules with <b>support ≥ minsup</b> and <b>confidence ≥ minconf</b>.</p>
<p><b>Brute force:</b> list all possible rules, compute support and confidence for each, prune those that fail the thresholds → <b>computationally prohibitive</b>.</p>
<p><b>Observations:</b> rules from the same itemset (binary partitions of it) have <b>identical support</b> but can have <b>different confidence</b>, so support and confidence requirements can be decoupled.</p>
<div class="algo"><b>Two-step approach</b><ol><li><b>Frequent itemset generation:</b> generate all itemsets with support ≥ minsup.</li><li><b>Rule generation:</b> from each frequent itemset, generate high-confidence rules, each a binary partitioning of the itemset.</li></ol>Frequent itemset generation is still computationally expensive.</div>
<figure><img src="img/ar_lattice.jpg" alt="Itemset lattice" loading="lazy"><figcaption>Slide 10: the itemset lattice for 5 items. Given d items there are 2<sup>d</sup> possible candidate itemsets.</figcaption></figure>
<p>Brute-force counting matches each of N transactions against each of M candidates (w = max transaction width): <b>O(NMw)</b>, expensive since <b>M = 2<sup>d</sup></b>.</p>
<div class="callout ex"><b>Slides 4 and 8 example:</b> TIDs 1 {A, C, D}, 2 {B, C, E}, 3 {A, B, C, E}, 4 {B, E}; minsup = 0.5, minconf = 2/3.<br>
Frequent itemsets: {A} 2/4, {B} 3/4, {C} 3/4, {E} 3/4, {A,C} 2/4, {B,C} 2/4, {B,E} 3/4, {C,E} 2/4, {B,C,E} 2/4. ({D} is 1/4: not frequent.)<br>
Rules (blank on the slide) <span class="tag add">my calculation</span>: A→C (1.0), C→A (0.67), B→C (0.67), C→B (0.67), B→E (1.0), E→B (1.0), C→E (0.67), E→C (0.67), B→CE (0.67), C→BE (0.67), E→BC (0.67), BC→E (1.0), BE→C (0.67), CE→B (1.0). <b>All 14 reach minconf 2/3.</b><br>
Check one: conf(C → A) = s({A, C}) / s({C}) = (2/4) / (3/4) = 2/3.</div>`},
{ id: "apriori", title: "Apriori", html: `
<p><b>Apriori principle:</b> if an itemset is frequent, then all of its subsets must also be frequent. Equivalently, if an itemset is infrequent, all its supersets are infrequent, so they can be pruned.</p>
<div class="fx">∀ X, Y : (X ⊆ Y) ⇒ s(X) ≥ s(Y)</div>
<p>The support of an itemset never exceeds the support of its subsets: the <b>anti-monotone property</b> of support.</p>
<div class="algo"><b>Apriori algorithm</b><ol><li>Let k = 1; generate frequent itemsets of length 1.</li><li>Repeat until no new frequent itemsets are identified:<ol><li>Generate candidate (k+1)-itemsets from frequent k-itemsets.</li><li>Prune candidates containing infrequent subsets.</li><li>Count the support of each candidate by scanning the DB.</li><li>Eliminate candidates that are infrequent.</li></ol></li></ol></div>
<p><b>Bottleneck</b> <span class="tag quiz">Quiz</span>: generating (and counting) frequent candidates is the most time-consuming step. Its cost depends on the dataset size (counting), the number of unique items (candidate generation) and the number and size of frequent itemsets (rule formation).</p>
<h4>Improving Apriori (slides marked "Self Study Only")</h4>
<p>General ideas: reduce passes of database scans; shrink the number of candidates; facilitate support counting.</p>
<ul><li><b>Hash tree for counting:</b> candidates are stored in a hash tree; leaves hold itemsets and counts, interior nodes hold hash tables. Needs a hash function (slide: h(p) = p mod 3, branches 1,4,7 / 2,5,8 / 3,6,9) and a max leaf size (split a leaf that exceeds it).</li></ul>
<figure><img src="img/ar_hashtree.jpg" alt="Hash tree" loading="lazy"><figcaption>Slide 17: 15 candidate 3-itemsets stored in a hash tree with h(p) = p mod 3.</figcaption></figure>
<table><thead><tr><th>Method</th><th>Idea</th></tr></thead><tbody>
<tr><td>Partition (Savasere et al., VLDB'95)</td><td>Scan the DB only twice: an itemset frequent in the DB must be frequent in at least one partition. Scan 1 finds local frequent patterns; scan 2 consolidates global ones.</td></tr>
<tr><td>DHP, Direct Hashing and Pruning (Park, Chen, Yu, SIGMOD'95)</td><td>Reduce candidates: a k-itemset whose hash bucket count is below the threshold cannot be frequent (e.g. ab is not a candidate if the bucket {ab, ad, ae} is below minsup).</td></tr>
<tr><td>Sampling (Toivonen, VLDB'96)</td><td>Mine a sample with Apriori; scan the DB once to verify (check only borders, e.g. abcd instead of ab, ac…); scan again for missed patterns.</td></tr>
<tr><td>DIC, Dynamic Itemset Counting (Brin et al., SIGMOD'97)</td><td>Reduce scans: start counting {x1…xk} as soon as all its (k−1)-subsets are known frequent, instead of waiting for the next pass.</td></tr></tbody></table>
<p><b>Redundant rules:</b> for the same support and confidence, if we have {a,d} ⇒ {c,e,f,g}, then {a,d} ⇒ {c,e,f}, {a} ⇒ {c,e,f,g}, {a,d,c} ⇒ {e,f,g} and {a} ⇒ {d,c,e,f,g} are redundant.</p>`},
{ id: "compact", title: "Maximal and closed frequent itemsets", html: `
<p>Some itemsets are redundant because they have the same support as their supersets, so the number of frequent itemsets can explode and a compact representation is needed.</p>
<div class="callout ex"><b>Slide 24:</b> 15 transactions; items A1–A10 appear together in TIDs 1–5, B1–B10 in 6–10, C1–C10 in 11–15. Every non-empty subset of each group is frequent:<br>
number of frequent itemsets = 3 × Σ<sub>k=1..10</sub> C(10, k) = 3 × (2<sup>10</sup> − 1) = <b>3069</b> <span class="tag add">my calculation</span>, though the data has only three real patterns.</div>
<ul><li><b>Maximal frequent itemset:</b> frequent, and <b>none of its immediate supersets is frequent</b>. Maximal itemsets sit just inside the border between frequent and infrequent itemsets.</li>
<li><b>Closed itemset:</b> <b>none of its immediate supersets has the same support</b>. Closed frequent itemsets give a minimal representation <b>without losing support information</b>.</li>
<li>Relationship: maximal frequent ⊆ closed frequent ⊆ frequent.</li></ul>
<div class="figrow"><figure><img src="img/ar_maximal.jpg" alt="Maximal frequent itemsets" loading="lazy"><figcaption>Slide 25: maximal itemsets (highlighted) and the border with infrequent itemsets.</figcaption></figure>
<figure><img src="img/ar_closed.jpg" alt="Closed vs maximal" loading="lazy"><figcaption>Slide 26: maximal ⊂ closed ⊂ frequent.</figcaption></figure></div>
<p><b>Closed association rules:</b> X ⇒ Y is a rule on frequent closed itemsets if (1) both X and X ∪ Y are frequent closed itemsets; (2) no frequent closed itemset Z exists with X ⊂ Z ⊂ (X ∪ Y); (3) its confidence passes min conf.</p>
<p><span class="tag lab">Lab</span> Lab 1 Q7 used <b>MaxFPGrowth</b>, which returns only maximal patterns.</p>`},
{ id: "fpgrowth", title: "FP-Growth", html: `
<p><b>Bottleneck of candidate generation:</b> multiple DB scans are costly, and long patterns need many passes and many candidates. To find the frequent itemset i<sub>1</sub>i<sub>2</sub>…i<sub>100</sub>: 100 scans and C(100,1) + C(100,2) + … + C(100,100) = 2<sup>100</sup> − 1 ≈ 1.27 × 10<sup>30</sup> candidates. Can we avoid candidate generation?</p>
<p><b>FP-Growth</b> (Han, Pei, Yin, SIGMOD 2000, "Mining frequent patterns without candidate generation"): mine in main memory to reduce DB scans, without candidate generation. More frequent items get better chances of sharing prefixes. Strategy: <b>divide and conquer</b>.</p>
<div class="algo"><b>Phase 1: construct the FP-tree</b><ol><li>Scan the DB once; find frequent 1-itemsets; sort them in <b>frequency-descending order</b>.</li><li>Scan the DB again; for each transaction keep only frequent items, <b>reorder</b> them by that order, and insert the transaction into the tree (shared prefixes increase counts).</li></ol>
<b>Phase 2: FP-Growth</b><ol><li>Divide the FP-tree into conditional FP-trees (conditional databases), each associated with one frequent item.</li><li>Mine each separately, exploring the tree <b>bottom-up</b> (e.g. first itemsets ending in e, using only paths containing e; find the prefix paths ending in e; continue for other items).</li></ol></div>
<div class="callout ex"><b>Slides 32–34 (min_support = 3):</b> counts f:4, c:4, a:3, b:3, m:3, p:3 (other items infrequent). Order f, c, a, b, m, p.<br>
TID 100 {a,c,d,f,g,i,m,p} → f,c,a,m,p · 200 {a,b,c,f,i,m,o} → f,c,a,b,m · 300 {b,f,h,j,o} → f,b · 400 {b,c,k,s,p} → c,b,p · 500 {a,c,e,f,l,m,n,p} → f,c,a,m,p.<br>
Result: root → f:4 → c:3 → a:3 → (m:2 → p:2) and (b:1 → m:1); f:4 → b:1; root → c:1 → b:1 → p:1.</div>
<figure><img src="img/ar_fpsteps.jpg" alt="FP-tree built step by step" loading="lazy"><figcaption>Slide 34: the tree after TID 100, 200, 300 and 400.</figcaption></figure>
<figure><img src="img/ar_fptree.jpg" alt="Final FP-tree with header table" loading="lazy"><figcaption>Slide 33: the final tree; the header table's pointers link all nodes of the same item.</figcaption></figure>
<figure><img src="img/ar_fptree2.jpg" alt="Another FP-tree example" loading="lazy"><figcaption>Slide 35: another example (10 transactions, items A–E); pointers assist frequent itemset generation.</figcaption></figure>
<p><b>Pattern growth property:</b> let α be a frequent itemset in DB, B its conditional pattern base, β an itemset in B. Then α ∪ β is frequent in DB iff β is frequent in B. E.g. "abcdef" is frequent iff "abcde" is frequent and "f" is frequent in the transactions containing "abcde".</p>
<p><b>Why FP-Growth wins:</b> divide and conquer decomposes both the task and the DB into a focused search of smaller databases; no candidate generation or test; compressed database (FP-tree); no repeated scans of the whole DB; basic operations are counting local frequent items and building sub-FP-trees.</p>
<p><b>Why sorting matters</b> <span class="tag quiz">Quiz</span>: sorting items by frequency makes more transactions share prefixes, so the tree is smaller (fewer branches, less memory, easier bottom-up traversal and extraction). Without sorting, construction is quicker but the tree has more, redundant branches and mining is slower.</p>
<p><span class="tag lab">Lab</span> Lab 1 ran FPGrowth (PAMI) with a minSup, compared Top-K FAE and MaxFPGrowth.</p>`},
{ id: "evaluation", title: "Pattern evaluation and interestingness", html: `
<p>Rule mining produces too many rules, many uninteresting or redundant ({A,B,C} → {D} is redundant with {A,B} → {D} if they have the same support and confidence). Originally only support and confidence were used; <b>interestingness measures</b> prune and rank patterns.</p>
<table><thead><tr><th>Contingency table for X → Y</th><th>Y</th><th>not Y</th><th></th></tr></thead><tbody>
<tr><td>X</td><td>f11</td><td>f10</td><td>f1+</td></tr><tr><td>not X</td><td>f01</td><td>f00</td><td>f0+</td></tr><tr><td></td><td>f+1</td><td>f+0</td><td>T</td></tr></tbody></table>
<p>f11 = support of X and Y; f10 = X and not Y; f01 = not X and Y; f00 = neither. Used to define support, confidence, lift, Gini, J-measure…</p>
<figure><img src="img/ar_confidence.jpg" alt="Drawback of confidence" loading="lazy"><figcaption>Slide 43: Tea → Coffee has confidence 0.75, but P(Coffee) = 0.9 and P(Coffee | not Tea) = 0.9375. High confidence, misleading rule.</figcaption></figure>
<p><b>Statistical independence</b> (1000 students: 600 swim, 700 bike, 420 both): P(S ∧ B) = 0.42 and P(S) × P(B) = 0.6 × 0.7 = 0.42, so they are <b>independent</b>. If P(S ∧ B) &gt; P(S)P(B): positively correlated; &lt;: negatively correlated.</p>
<div class="fx">Lift = P(Y | X) / P(Y) &nbsp; · &nbsp; Interest I = P(X, Y) / (P(X) P(Y))</div>
<div class="fx">PS = P(X, Y) − P(X) P(Y) &nbsp; · &nbsp; φ = [P(X, Y) − P(X)P(Y)] / √( P(X)[1 − P(X)] P(Y)[1 − P(Y)] )</div>
<div class="callout ex"><b>Tea → Coffee:</b> lift = 0.75 / 0.9 = <b>0.833</b> &lt; 1 → negatively associated, despite 75% confidence <span class="tag add">my calculation</span>.<br>
<b>Compare Metrics quiz</b> <span class="tag quiz">Quiz</span>: P(newspaper and coffee) = 0.08, P(newspaper) = 0.2, P(coffee) = 0.4. Confidence = 0.08 / 0.2 = <b>0.4</b>; lift = 0.4 / 0.4 = <b>1.0</b>; interest = 0.08 / (0.2 × 0.4) = <b>1.0</b>; PS = 0.08 − 0.08 = 0. Independent.</div>
<p>Other measures listed on slide 46: correlation φ, odds ratio α, kappa κ, interest I, cosine IS = P(X,Y)/√(P(X)P(Y)), Piatetsky-Shapiro PS, collective strength S, Jaccard ζ = P(X,Y)/(P(X) + P(Y) − P(X,Y)), all-confidence h. Some are good for certain applications but not others.</p>
<p><b>Properties of a good measure M (Piatetsky-Shapiro):</b> M(A,B) = 0 if A and B are statistically independent; M increases monotonically with P(A,B) when P(A), P(B) stay fixed; M decreases monotonically with P(A) [or P(B)] when P(A,B) and the other stay fixed.</p>
<table><thead><tr><th>Symmetric: M(A,B) = M(B,A)</th><th>Asymmetric</th></tr></thead><tbody><tr><td>Support, collective strength, cosine, Jaccard</td><td>Confidence, conviction, Laplace, J-measure, lift (as listed on slide 48)</td></tr></tbody></table>
<p><b>Setting minsup is hard:</b> too high misses rare but interesting items (e.g. {caviar, vodka}); too low is computationally expensive with too many itemsets.</p>
<div class="fx">Cross support r(X) = min{s(x<sub>1</sub>), …, s(x<sub>d</sub>)} / max{s(x<sub>1</sub>), …, s(x<sub>d</sub>)}</div>
<p><b>h-confidence (all-confidence):</b> the minimum confidence of any rule formed from itemset X: hconf(X) = min(conf(X1 → X2)) over X1, X2 ⊂ X, X1 ∩ X2 = ∅, X1 ∪ X2 = X.</p>
<p><b>Simpson's paradox:</b> confounding (hidden) variables can make an observed relationship vanish or change direction; proper grouping is needed to avoid misleading patterns.</p>
<p><b>Subjective interestingness</b> (Silberschatz &amp; Tuzhilin): a pattern is interesting if it contradicts the user's expectation, or if it is actionable.</p>`},
{ id: "multilevel", title: "Multilevel, multidimensional and quantitative rules", html: `
<p><b>Multilevel rules (slides marked "Optional"):</b> items form hierarchies (Food → Milk → 2% / Low fat → brand), lower-level items have lower support, and transactions can be encoded by level (e.g. 111 = level codes).</p>
<ul><li>Top-down, progressive deepening: first high-level strong rules (milk → bread [20%, 60%]), then lower-level weaker rules (2% milk → wheat bread [6%, 50%]). Variations: level-crossed rules; alternative hierarchies.</li>
<li><b>Uniform support:</b> same minsup at every level. Too high misses low-level associations; too low generates too many high-level ones.</li>
<li><b>Reduced support:</b> lower minsup at lower levels, with 4 strategies: level-by-level independent (full breadth, no pruning); level-cross filtering by single item (examine a child only if its parent is frequent); level-cross filtering by k-itemset; controlled level-cross filtering by single item (a level passage threshold lets sub-frequent parents through).</li>
<li><b>Flexible support constraints:</b> real frequencies differ (diamond, watch, pens), so special items or groups can get their own support.</li></ul>
<p><b>Multidimensional rules:</b> age(34–35) ∧ income(30K–50K) ⇒ buys(HDTV), vs single-dimensional buys(bread) ∧ buys(milk) ⇒ buys(butter). Attributes are categorical (finite, unordered) or numerical (ordered).</p>
<p><b>Discretization issues:</b> intervals too small → not enough support; too large → not enough confidence; using all possible intervals costs O(n²) ranges and gives too many rules.</p>
<p><b>Srikant &amp; Agrawal (SIGMOD'96):</b> equi-depth partitioning; a <b>partial completeness</b> measure decides the number of partitions; merge adjacent intervals while support stays below max-support; then run ordinary rule mining and keep interesting rules.</p>
<ul><li><b>K-complete:</b> P ⊆ C (frequent itemsets) is K-complete if every itemset in C has a generalization in P whose support is at most K times its own. Smaller K = less information lost. Slide 71: itemsets 2, 3, 5, 7 form a 1.5-complete set.</li>
<li><b>R-interesting:</b> Z is R-interesting w.r.t. its generalization Z′ if P(Z) ≥ R × E<sub>Z′</sub>(Z), where E<sub>Z′</sub>(Z) = [P(z1)/P(z1′)] × … × [P(zk)/P(zk′)] × P(Z′).</li></ul>`},
{ id: "correlation", title: "Correlation and weighted items", html: `
<div class="fx">Corr(A, B) = P(A ∪ B) / (P(A) P(B))</div>
<p>Here P(A ∪ B) is the probability of transactions containing both A and B. Corr = 1 independent; &lt; 1 negatively correlated; &gt; 1 positively correlated.</p>
<div class="callout ex"><b>Slide 74:</b> 10,000 transactions; 6000 contain games, 7500 videos, 4000 both. Corr = 0.4 / (0.6 × 0.75) = <b>0.89</b> &lt; 1: games and videos are <b>negatively</b> associated, even though {games} → {videos} has confidence 4000/6000 = 0.67 <span class="tag add">my calculation</span>.</div>
<p><b>Weighted items:</b> give each item a weight (from profit), compute a weighted support, and mine rules above a minimum weighted support.</p>
<div class="callout ex"><b>Slide 75:</b> weights A 0.1, B 0.3, C 0.4, D 0.8, E 0.9; 7 transactions; minimum weighted support 0.4.<br>
{B, E} appears in 5 of 7 transactions (100, 300, 400, 600, 700): weighted support = (0.3 + 0.9) × 5/7 = <b>0.86</b> ≥ 0.4 → kept.</div>`},
{ id: "quiz", title: "Quizzes for this lecture", html: `
<h4>Causality vs. Co-occurrence <span class="tag quiz">Quiz</span> 0.49 / 0.7</h4>
<ul><li>Causality: <b>involves cause and effect; associates with relation, cause and effect</b>. Not "cause and effect at the same time", not "indicates how things progress" (you ticked it).</li>
<li>Co-occurrence: <b>involves various items/events; above-chance frequency of more than two items in the same place; items appeared at the same time</b>. Not "at different times".</li>
<li>Causally related = <b>one event causes the other</b>. Co-occurrence but not causality: <b>ice cream sales and drowning incidents</b>.</li>
<li>DPP "ocean current effect" claim: <b>may simply be co-occurring; additional evidence is needed</b>.</li>
<li>Match: sunburn and swimming at the beach = <b>co-occurrence</b>; studying hard and good grades = <b>causality</b>; winter and warm clothes = <b>co-occurrence</b>; brushing teeth and dental health = <b>causality</b>; internet usage and knowledge = <b>co-occurrence</b>. <span class="tag odd">Odd key</span> sunburn and warm clothes look causal; the key treats them as co-occurring (a shared cause: sun, cold).</li>
<li>Association rules usually refer to <b>co-occurrence</b>.</li></ul>
<h4>Bottleneck of Association Rules <span class="tag quiz">Quiz</span> 0.2 / 0.2</h4>
<ul><li>Count support of candidates ↔ <b>size of the dataset</b>; generate frequent itemsets ↔ <b>number of unique items</b>; form rules ↔ <b>number and size of frequent itemsets</b> (unused: complexity of the rules).</li><li>Most time-consuming: <b>generate frequent candidates</b>.</li></ul>
<h4>Compare Metrics <span class="tag quiz">Quiz</span></h4>
<ul><li>NOT a common measure of rule strength: <b>entropy</b>.</li><li>Newspaper → coffee: confidence 0.4, lift 1.0, interest 1.0 (a fourth row's label is blank in the screenshot).</li><li>Predictive ability of X for Y: <b>confidence, lift</b> (the screenshot cuts off before the last options).</li></ul>
<h4>Another FP-Tree Construction Example <span class="tag quiz">Quiz</span> 0.5 / 0.5</h4>
<figure><img src="img/q_fp_table.jpg" alt="FP-tree quiz transactions" loading="lazy" style="max-width:260px"><figcaption>minsup = 3. Counts: C 8, B 5, D 5, E 4, A 3, G 3, F 1, K 1.</figcaption></figure>
<figure><img src="img/q_fp_trees.jpg" alt="Tree 1 and Tree 2" loading="lazy"><figcaption>Tree 1 sorts items by frequency (C first); Tree 2 keeps the original order.</figcaption></figure>
<ul><li>Frequent 1-itemsets: <b>A, B, C, D, E, G</b>.</li><li>Tree 1 used all five steps (find, sort, filter, reorder, construct). Tree 2 skipped sorting and reordering.</li>
<li>Tree 1: easier bottom-up traversal, more time to construct, easier extraction, fewer branches, saves memory. Tree 2: more branches, slower mining, many redundant sub-branches.</li><li>Sorting is essential and beneficial: <b>True</b>.</li></ul>`}
  ],
  exam: [
    "Support = σ(X ∪ Y)/N; confidence = σ(X ∪ Y)/σ(X). X ∪ Y means transactions containing both.",
    "Association rules show co-occurrence, not causality.",
    "Apriori principle: subsets of a frequent itemset are frequent (anti-monotone support).",
    "Rules from the same itemset share support but differ in confidence.",
    "2^d candidate itemsets; brute force O(NMw).",
    "Maximal: no frequent immediate superset. Closed: no immediate superset with the same support. Maximal ⊆ closed ⊆ frequent.",
    "FP-Growth: two scans, no candidate generation, sort by descending frequency, mine bottom-up via conditional FP-trees.",
    "High confidence can mislead: check lift/interest (Tea → Coffee lift 0.83).",
    "Lift or interest = 1 means independent; < 1 negative; > 1 positive.",
    "Entropy is not a rule-strength measure."
  ],
  connections: [
    "Transaction data (L1A) is the input format.",
    "Discretization (L1A) is needed for quantitative rules.",
    "Statistical independence ties to Bayes (L3).",
    "Lab 1 section 5.4.2 mined frequent patterns from document transactions."
  ]
});
