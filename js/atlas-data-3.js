/* data mining atlas: content part 3 (text mining and language models, Sessions 5–7) */
(function () {
const A = DM.atlas;
const N = o => A.nodes.push(o);
const E = (from, to, type, why) => A.edges.push({ from, to, type, why });

N({ id: "text", n: "Text mining and language models", a: "text", k: "area", l: "l6", s: "tm", sl: "Sessions 5–7, slides 106–109",
  d: "Data mining on text: text processing (including NLP) is the preprocessing that turns text into something classification, clustering or association rules can use (slide 108).",
  why: "Text is subjective human interpretation of the world (slide 107), unstructured and sparse. Traditional NLP aims at understanding and answering in perfect conditions; text mining aims at overview and trends and accepts noise (slide 109).",
  io: { in: "Raw text documents.", out: "Representations (term vectors, embeddings), extracted entities and relations, topics, or generated text." },
  use: ["The data is text: reviews, posts, documents, transcripts, search queries."],
  clue: ["\"documents\", \"reviews\", \"posts\", \"sentences\", \"words\""], ex: ["7.1", "1.3"] });

/* --- NLP --- */
N({ id: "nlp", n: "NLP pipeline (lexical → syntactic → semantic → inference)", a: "text", k: "concept", p: "text", l: "l4", s: "lang", sl: "Sessions 5–7, slides 2–8",
  d: "Levels of analysing a sentence: lexical analysis / POS tagging, syntactic analysis (parsing), semantic analysis, inference.",
  why: "Chomsky (1957): a language is a set of finite sentences built from a finite set of elements, which makes computational processing possible.",
  how: { ex: "\"This is the best thing happened in my life\" → POS tags → noun/prep phrases → Happened(t1, t2, m1) → Happy(x)." },
  conf: [["nlu", "Lexical and syntactic levels are NLP; semantic analysis and inference are the NLU side."]] });
N({ id: "nlu", n: "NLP vs NLU", a: "text", k: "concept", p: "nlp", l: "l4", s: "lang", sl: "Sessions 5–7, slide 8",
  d: "NLU (natural language understanding) is the subset of NLP tasks that need meaning: relation extraction, semantic parsing, paraphrase & inference, sentiment, dialogue, summarization. POS, parsing, NER, text categorization are NLP-only; ASR and TTS sit outside (speech)." });
N({ id: "wordseg", n: "Word segmentation", a: "text", k: "technique", p: "nlp", l: "l4", s: "tech", sl: "Sessions 5–7, slide 11",
  d: "Splitting text into words when there are no explicit boundaries (Chinese, Japanese). Tools: Jieba, CKIP, statistics." });
N({ id: "pos", n: "Part-of-speech (POS) tagging", a: "text", k: "technique", p: "nlp", l: "l4", s: "tech", sl: "Sessions 5–7, slide 12",
  d: "Assign a part of speech to each word. Tag sets vary (simple N/V/A vs Penn-style NN/VBD/JJ)." });
N({ id: "stem", n: "Stemming", a: "text", k: "technique", p: "nlp", l: "l4", s: "tech", sl: "Sessions 5–7, slide 13",
  d: "Reduce inflected/derived words to a root form (Porter stemmer: \"industries\" → \"industri\") for more accurate word statistics.",
  why: "Different forms of a word should be counted together (Spanish correr: 18 forms → one root).", trap: ["Stems need not be real words."] });

/* --- representation --- */
N({ id: "bow", n: "Vector space model (bag of words)", a: "text", k: "technique", p: "text", l: "l4", s: "bow", sl: "Sessions 5–7, slides 14, 19",
  d: "Represent each document by a term vector: one dimension per term, value = the term's importance. Word order is ignored.",
  why: "Turns text into document data that similarity measures and classifiers can use.",
  io: { in: "Documents (after segmentation/stemming).", out: "Sparse term vectors (document data)." },
  use: ["Exact keyword matching, simple retrieval and classification features (Lab 2)."],
  avoid: ["Meaning matters: no semantic relationship between words, sparsity, curse of dimensionality (slide 19)."],
  trap: ["\"The teacher criticized the student\" = \"The student criticized the teacher\" in BOW."],
  conf: [["w2v", "BOW: discrete, independent, sparse counts. Word2Vec: dense vectors that capture meaning (quiz BOW vs Word2Vec)."]], ex: ["7.1"] });
N({ id: "tfidf", n: "TF-IDF", a: "text", k: "measure", p: "bow", l: "l4", s: "bow", sl: "Sessions 5–7, slides 15–17",
  d: "Term weight = tf × idf: frequent in this document, rare across documents. idf = log(N/df) + 1 scales down terms that occur in many documents (stop words).",
  how: { math: "tfᵢⱼ = nᵢⱼ / normalizer; idfᵢ = log(N/dfᵢ) + 1; weight = tf × idf", ex: "\"text\" in d2 of 3 toy documents: 0.5 × 1.477 = 0.739 [portal calculation]." },
  use: ["Weighting document vectors before cosine similarity or classification."], ex: ["7.1"] });
N({ id: "bm25", n: "BM25 term frequency", a: "text", k: "measure", p: "tfidf", l: "l4", s: "bow", sl: "Sessions 5–7, slide 16",
  d: "tfᵢⱼ = nᵢⱼ(k + 1) / (nᵢⱼ + k), k usually 1.2: repeats count less and less (never above k + 1).",
  use: ["Sparse keyword retrieval; the sparse half of hybrid retrieval in RAG (slide 94)."] });
N({ id: "onehot", n: "One-hot encoding", a: "text", k: "technique", p: "w2v", l: "l4", s: "w2v", sl: "Sessions 5–7, slide 23",
  d: "One 1 per word, zeros elsewhere; avoids the false order of integer codes. The input to Word2Vec; one-hot × W selects one row of W (the word vector)." });
N({ id: "w2v", n: "Word2Vec", a: "text", k: "algorithm", p: "text", l: "l4", s: "w2v", sl: "Sessions 5–7, slides 18–27",
  d: "Mikolov et al. (2013): a shallow neural network learns a dense vector per word from its context, so words with similar contexts get similar vectors. Two models: CBOW and skip-gram.",
  why: "Fixes bag of words' lack of semantic relationships, sparsity and dimensionality (slide 19). Context represents semantics (slide 20).",
  io: { in: "A large unlabelled corpus (one-hot words in context windows).", lab: "No class labels; the context itself is the training signal [i].", out: "One fixed dense vector per word (the hidden-layer weights)." },
  how: { steps: ["Slide a window over the text.", "CBOW: predict the target from the context; skip-gram: predict the context from the target.", "Train by backprop; the hidden layer W holds the word vectors."] },
  use: ["Word similarity, features that capture meaning, training your own task-specific models (mock exam 7.1, Bob's view)."],
  avoid: ["The same word needs different meanings in different sentences: one fixed vector per word (polysemy quiz: 別別別, Buffalo)."],
  conf: [["bert", "Word2Vec: one static vector per word. BERT: contextual vectors from a deep bidirectional Transformer."], ["bow", "BOW counts; Word2Vec embeds meaning."]],
  ex: ["7.1", "7.2"] });
N({ id: "cbow", n: "CBOW (continuous bag of words)", a: "text", k: "model", p: "w2v", l: "l4", s: "w2v", sl: "Sessions 5–7, slides 22–25",
  d: "Predict the target word from its surrounding context words. Window 2 on \"I am eating good pizza now\": ([I, am, good, pizza], eating).",
  conf: [["skipgram", "Skip-gram is the reverse: target → context."]], ex: ["7.2"] });
N({ id: "skipgram", n: "Skip-gram", a: "text", k: "model", p: "w2v", l: "l4", s: "w2v", sl: "Sessions 5–7, slides 26–27",
  d: "Predict the context words from the target word; window length sets the context. Advantages: captures rare words and semantic similarity (intelligent ≈ smart).",
  how: { ex: "Window 2: (brown, the), (brown, quick), (brown, fox), (brown, jumps)." }, conf: [["cbow", "CBOW: context → target."]], ex: ["7.2"] });

/* --- information extraction --- */
N({ id: "ie", n: "Information extraction", a: "text", k: "family", p: "text", l: "l4", s: "ie", sl: "Sessions 5–7, slides 28–37",
  d: "Named entity recognition, co-reference resolution and relation extraction (Hearst patterns, bootstrapping).", ex: ["7.1"] });
N({ id: "ner", n: "Named entity recognition (NER)", a: "text", k: "technique", p: "ie", l: "l4", s: "ie", sl: "Sessions 5–7, slides 28–31",
  d: "Find the exact span of every named mention and classify it (person, organization, location…). Approaches: rule-based (1990s) → ML with annotated data (CRF) → deep learning / pretrained LMs.",
  how: { ex: "\"Apple released a new product … I bought an apple … New York\": Apple = Organization, New York = Location; the fruit is not an entity." },
  use: ["Extracting structured facts (symptoms, names) from text (mock exam 7.1 D) [i]."], ex: ["7.1"] });
N({ id: "coref", n: "Co-reference resolution", a: "text", k: "technique", p: "ie", l: "l4", s: "ie", sl: "Sessions 5–7, slides 32–33",
  d: "Identify mentions, decide which refer to the same entity, group them (Apple = The company; a new product = it; an apple = It)." });
N({ id: "relext", n: "Relation extraction: Hearst patterns and bootstrapping", a: "text", k: "technique", p: "ie", l: "l4", s: "ie", sl: "Sessions 5–7, slides 34–37",
  d: "Hearst patterns (1992) find IS-A relations (\"Y such as X\"). Bootstrapping: start from seed pairs (e.g. Wikipedia infoboxes), find sentences, generalize patterns, find new pairs, iterate." });

/* --- language models --- */
N({ id: "lm", n: "Language model", a: "text", k: "family", p: "text", l: "l5", s: "lm", sl: "Sessions 5–7, slides 38–44",
  d: "Predicts the most probable next word given the previous words, learning syntax and semantics. Trend: a universal representation, pre-trained once (unsupervised) and fine-tuned with labelled data.",
  how: { steps: ["Stage 1: unsupervised pre-training on huge text.", "Stage 2: fine-tuning with labelled data."], ex: "Timeline: 2017 Transformer → 2018 GPT, ELMo → 2019 BERT → 2020 GPT-3, PEGASUS → 2022 ChatGPT → … → 2025 DeepSeek-R1." },
  ex: ["7.1", "7.3"] });
N({ id: "rnn", n: "Recurrent neural network (RNN)", a: "text", k: "model", p: "lm", l: "l5", s: "rnn", sl: "Sessions 5–7, slides 45–48",
  d: "Processes a sequence one step at a time, keeping a hidden state (memory); the same weights U, V, W at every step. Trained to predict the next word (cross-entropy loss).",
  use: ["Any input length; model size doesn't grow with input."], avoid: ["Recurrent computation is slow; hard to access information from many steps back."],
  conf: [["transformer", "Transformer replaces recurrence with self-attention: any two positions are one step apart and computed in parallel."]] });
N({ id: "attn", n: "Self-attention", a: "text", k: "technique", p: "lm", l: "l5", s: "attn", sl: "Sessions 5–7, slides 49–55",
  d: "How strongly one word relates to every other word; each position looks directly at all others (constant path length). Attention(Q, K, V) = softmax(QKᵀ/√dₖ)V.",
  how: { ex: "\"The animal didn't cross the street because it was too tired\": attention links \"it\" to \"animal\"." },
  conf: [["rnn", "RNN passes information step by step; attention connects any pair directly."]], ex: ["7.3"] });
N({ id: "multihead", n: "Multi-head attention", a: "text", k: "technique", p: "attn", l: "l5", s: "attn", sl: "Sessions 5–7, slides 53, 55",
  d: "Several attention heads, each with its own randomly initialized weights, capture different aspects of the input; their outputs are combined.",
  why: "One head can focus on one kind of relationship; several heads see the sentence from different perspectives (life-philosophy quiz: \"we all perceive the world differently\").",
  ex: ["7.3"] });
N({ id: "transformer", n: "Transformer", a: "text", k: "model", p: "lm", l: "l5", s: "attn", sl: "Sessions 5–7, slides 51–56",
  d: "\"Attention Is All You Need\" (2017): stacks of encoders (self-attention + feed-forward) and decoders (self-attention + encoder-decoder attention + feed-forward).",
  use: ["Parallel processing; any pair of words connected directly (why Transformers scale, quiz)."], avoid: ["Cost grows with n² in sequence length (quiz)."],
  ex: ["7.3"] });
N({ id: "bert", n: "BERT", a: "text", k: "model", p: "lm", l: "l5", s: "bert", sl: "Sessions 5–7, slides 57–70",
  d: "Bidirectional Encoder Representations from Transformers: encoder-only, deep bidirectional, pre-trained with masked LM and next sentence prediction, then fine-tuned.",
  why: "A left-to-right language model is unidirectional; BERT uses left and right context together.",
  io: { in: "WordPiece tokens with [CLS] and [SEP]; token + segment + position embeddings.", out: "A contextual vector per token; [CLS] is the aggregate representation for classification." },
  how: { steps: ["Pre-train: masked LM (15% tokens; 80/10/10) + NSP (50% IsNext).", "Fine-tune on the task (GLUE: entailment, similarity, QA…)."], ex: "BASE: 12 layers, 768 hidden, 12 heads; LARGE: 24, 1024, 16." },
  use: ["Understanding tasks: sentence similarity, question answering, inference, classification (GLUE tasks on slide 70)."],
  avoid: ["Generating long text (that is GPT's design) [i]."],
  conf: [["w2v", "Word2Vec gives one static vector per word; BERT's vectors depend on the sentence."], ["gpt3", "BERT: bidirectional encoder for understanding; GPT: left-to-right generation."]],
  ex: ["7.1", "7.3"] });
N({ id: "mlm", n: "Masked LM and next sentence prediction", a: "text", k: "technique", p: "bert", l: "l5", s: "bert", sl: "Sessions 5–7, slides 63–68",
  d: "Masked LM (cloze): mask 15% of tokens, predict them from the output at those positions; of the chosen tokens 80% → [MASK], 10% → random word, 10% unchanged. NSP: predict whether sentence B follows A (50/50).",
  trap: ["80/10/10 exists because [MASK] never appears at fine-tuning time."] });
N({ id: "gpt3", n: "GPT-3 and InstructGPT", a: "text", k: "model", p: "lm", l: "l5", s: "gpt", sl: "Sessions 5–7, slides 71–87",
  d: "GPT-3 (175B parameters): \"Language Models are Few-Shot Learners\" — learns a task from a few examples in the prompt. InstructGPT: RLHF (supervised fine-tuning → reward model → PPO) aligns outputs with intent; 1.3B InstructGPT beat 175B GPT-3.",
  trap: ["Abilities come from data, parameters and compute (+ human feedback), not from embedded human cognition (quiz)."] });
N({ id: "halluc", n: "Hallucination", a: "text", k: "concept", p: "lm", l: "l5", s: "halluc", sl: "Sessions 5–7, slides 89–91",
  d: "Plausible but wrong output. \"Not a bug, a feature\": models are taught for the test, and the test rewards guessing over \"I don't know\"." });
N({ id: "rag", n: "Retrieval-augmented generation (RAG)", a: "text", k: "technique", p: "lm", l: "l5", s: "halluc", sl: "Sessions 5–7, slides 92–94",
  d: "Retrieve relevant evidence from a knowledge base, augment the prompt with it, generate a grounded answer. Hybrid retrieval: sparse BM25 + dense embeddings → fuse → rerank → generate.",
  why: "Fixes hallucination and outdated or irrelevant answers.", use: ["The answer must come from specific, current documents."] });
N({ id: "socratic", n: "Socratic prompting", a: "text", k: "technique", p: "lm", l: "l5", s: "halluc", sl: "Sessions 5–7, slides 95–99",
  d: "Edward Y. Chang: prompt with Socratic methods. Definition (conclusion, issue, outcome, reasons), elenchus (evidence, type, validity and credibility 1–10), dialectic (counterarguments, aggregate scores)." });
N({ id: "aiimpact", n: "How AI affects us", a: "text", k: "concept", p: "lm", l: "l5", s: "halluc", sl: "Sessions 5–7, slides 100–105",
  d: "Your Brain on ChatGPT (MIT 2025): LLM users showed weaker neural, linguistic and score outcomes; brain-first then LLM kept higher connectivity. LLM brain rot: junk training data harms models. Sycophantic AI (Science 2026): lowers prosocial intentions, increases dependence." });

/* --- topic mining and graphs --- */
N({ id: "topic", n: "Topic mining", a: "text", k: "family", p: "text", l: "l6", s: "topic", sl: "Sessions 5–7, slides 110–119",
  d: "Input: N documents and k topics. Output: k topics θ and each document's coverage μ of each topic. A topic is better represented as a word distribution than as a single term.",
  why: "Terms as topics are not generic, have incomplete coverage and suffer word sense ambiguity (slide 113).",
  io: { in: "A collection of documents and the number of topics k.", out: "Topics (word distributions) and per-document topic coverage." },
  conf: [["clu", "Both group without labels, but topic mining outputs word distributions and per-document coverage [i]."]] });
N({ id: "lda", n: "Latent Dirichlet Allocation (LDA)", a: "text", k: "algorithm", p: "topic", l: "l6", s: "lda", sl: "Sessions 5–7, slides 116–118",
  d: "Probabilistic topic model (Blei, Ng, Jordan 2003): documents are mixtures of topics, topics are word distributions. Learned by Gibbs sampling: reassign each word to a topic by p(t | d) × p(w | t).",
  how: { ex: "Slide 118: \"fish\" in doc 2 → purple 0.5 × 0.33 = 0.165 vs red 0.5 × 0.2 = 0.1 → purple." },
  avoid: ["Bag-of-words assumption ignores context (fixed by BERTopic)."], trap: ["Not Linear Discriminant Analysis."] });
N({ id: "textrank", n: "TextRank", a: "text", k: "algorithm", p: "topic", l: "l6", s: "textrank", sl: "Sessions 5–7, slides 120–125",
  d: "Graph-based ranking: nodes are terms, phrases or sentences; WS(Vᵢ) = (1 − d) + d Σ [wⱼᵢ / Σ wⱼₖ] WS(Vⱼ), d = 0.85.",
  avoid: ["Common words get high scores (\"the\" = 0.473 on the slide)."] });
N({ id: "bertopic", n: "BERTopic and GraphRAG", a: "text", k: "algorithm", p: "topic", l: "l6", s: "bertopic", sl: "Sessions 5–7, slides 126–129",
  d: "BERTopic: embed documents with Sentence-BERT → reduce dimensions → density clustering → topic words via class-based TF-IDF; keeps context that LDA loses. GraphRAG organizes extracted entities and relations into a knowledge graph for multi-hop reasoning." });
N({ id: "gnn", n: "Graph neural networks (GCN, GraphSAGE, GAT)", a: "text", k: "algorithm", p: "text", l: "l6", s: "gnn", sl: "Sessions 5–7, slides 130–135",
  d: "Learn from nodes and edges by aggregating neighbour features. GCN: graph convolution. GraphSAGE: sample S neighbours for K hops, mean/pool/LSTM aggregators, generalizes to unseen nodes. GAT: attention weights neighbours by importance.",
  use: ["Graph data: knowledge graphs, recommendation, relational reasoning."] });

/* ---------- cross-links ---------- */
E("nlp", "text", "preprocessing for", "Slide 108: text processing (including NLP) is the preprocessing step before mining text.");
E("stem", "bow", "prerequisite for", "Stemming merges word forms so term counts are accurate.");
E("wordseg", "bow", "prerequisite for", "Without word boundaries there are no terms to count.");
E("bow", "docdata", "produces", "The vector space model turns documents into document data (term vectors).");
E("tfidf", "bow", "weights", "TF-IDF gives each dimension of the term vector its importance.");
E("tfidf", "cosine", "used with", "TF-IDF vectors are compared with cosine similarity (Lab 2 retrieval).");
E("w2v", "bow", "improves on", "Slide 19: BOW has no semantic relationships, sparsity and dimensionality problems; Word2Vec addresses them.");
E("w2v", "nn", "uses", "Word2Vec is a neural network; the hidden-layer weights are the word vectors.");
E("w2v", "onehot", "uses", "Words enter Word2Vec as one-hot vectors (slide 23).");
E("cbow", "skipgram", "compared with", "Mirror images: CBOW predicts target from context; skip-gram predicts context from target.");
E("bow", "curse", "suffers from", "Huge sparse term vectors face the curse of dimensionality (slide 19).");
E("rnn", "lm", "is a type of", "RNNs were designed for language modelling (slide 46).");
E("transformer", "attn", "uses", "Transformer encoders and decoders are built from self-attention layers.");
E("transformer", "rnn", "improves on", "Replaces slow recurrence with parallel self-attention; constant path length between positions.");
E("bert", "transformer", "uses", "BERT uses only the Transformer encoder.");
E("bert", "w2v", "compared with", "Contextual vs static word representations (mock exam 7.1).");
E("bert", "mlm", "trained by", "Pre-training tasks: masked LM and next sentence prediction.");
E("gpt3", "transformer", "uses", "GPT is a Generative Pre-trained Transformer.");
E("rag", "bm25", "uses", "Hybrid retrieval's sparse half is BM25 keyword matching (slide 94).");
E("rag", "halluc", "fixes", "Grounding generation in retrieved evidence reduces hallucination (slide 92).");
E("multihead", "attn", "is a type of", "Multi-head = several attention units in parallel.");
E("gnn", "cnn", "analogous to", "Graph convolution aggregates neighbour nodes like image convolution aggregates nearby pixels (slide 131).");
E("gnn", "attn", "uses", "GAT weights neighbours with attention (slide 134).");
E("bertopic", "lda", "improves on", "BERTopic keeps the context that LDA's bag-of-words assumption discards (slide 127).");
E("bertopic", "bert", "uses", "Documents are embedded with Sentence-BERT.");
E("bertopic", "tfidf", "uses", "Topic words are extracted with class-based TF-IDF.");
E("lda", "bow", "assumes", "LDA is a bag-of-words probabilistic topic model (slide 115).");
E("ner", "coref", "followed by", "Co-reference links the mentions that NER finds into entities [i].");
})();
