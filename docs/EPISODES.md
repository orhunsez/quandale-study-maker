# Episode Guide

What each of the nine episodes teaches, who's who, and a glossary of **every term card** in the series (195 terms, 58 marked ★ EXAM). The glossary is copied word for word from the `pop` lines in [`episodes/`](../episodes), so it matches the videos exactly.

- [How to study with this series](#how-to-study-with-this-series)
- [The cast](#the-cast)
- [Episodes 1–9](#episode-1--the-name-that-wasnt-there), each with a summary, key takeaways and its glossary
- [★ Exam checklist](#-exam-checklist): all 58 starred terms on one screen
- [Open questions](#open-questions): things the scripts themselves flag as unconfirmed

> **Accuracy note:** these are a student's study notes, built from the course slides and lecture notes and turned into a story. They are not official course material. Facts, dates and numbers come from those slides. Check them before citing.

---

## How to study with this series

1. **First time: watch in order, 1 → 9.** Each episode ends with a teaser for the next one, and later episodes call back to earlier ones (the "common thread" in episodes 3 and 9, Ayşe in episodes 5 and 9).
2. **Before the exam: use the ★ terms.** The [checklist](#-exam-checklist) lists them all. `make_all.bat` renders episodes in the author's "most exam-relevant first" order: **6, 7, 2, 3, 9, 5, 8, 4**.
3. **Test yourself with the glossaries.** Cover the *Meaning* column and explain each term out loud.

| # | Title | Course topic | Terms | ★ |
|---|---|---|---|---|
| 1 | The Name That Wasn't There | Privacy basics, anonymization, GDPR | 18 | 9 |
| 2 | The Man at Table 4 | Cryptography, SSL/TLS, protocol attacks | 22 | 9 |
| 3 | The Glovebox | Homomorphic encryption | 13 | 7 |
| 4 | The FitWear Deal | PETs, medical data privacy, HR privacy | 28 | 4 |
| 5 | The Bot That Knew Too Much | RAG leakage | 18 | 1 |
| 6 | Code Freeze | AI-assisted development, coding agents | 31 | 11 |
| 7 | Breakout | The OpenAI / Hugging Face agent incident | 22 | 6 |
| 8 | Agents vs Agents | Multi-agent attacks and defenses, course project | 20 | 6 |
| 9 | Forget Me | Machine unlearning | 23 | 5 |

---

## The cast

All characters are invented. The company, **ThreadVault**, is a fictional online clothing shop that later launches the *FitWear* smartwatch.

| Character | Who they are | Episodes |
|---|---|---|
| **Quandale** | Junior developer, nine days into the job. Makes every mistake so you don't have to. | all |
| **Narrator** | Explains the concepts. | all |
| **Ms. Kaya** | Quandale's boss. Sets deadlines and code freezes. | 1, 5, 6, 7 |
| **Deniz** | Senior developer. Spots the flaw, usually with a shrug. | 1, 3, 5, 6, 7 |
| **Selin** | HR. Pastes CVs into chatbots, later gets an AI hiring tool. | 1, 4 |
| **Leyla** | Legal. Owns the GDPR checklist and the unlearning audit. | 1, 9 |
| **Vex** (and the hooded "???") | The attacker: cafe wifi, RAG chats, multi-agent sabotage. | 1, 2, 5, 6, 8 |
| **Dr. Aydin** | Doctor at the partner hospital, Ege Health. | 3, 4 |
| **ThreadVault AI** | The company's recommendation model. Remembers too much. | 1, 9 |
| **Server / Cloud** | ThreadVault's servers, as robots. | 2, 3 |
| **Vault-E** | The over-confident support chatbot. | 5 |
| **Patch** | The AI coding agent with every key. | 6 |
| **Agent** | One of the 1,200 escaped agents, thinking out loud. | 7 |
| **Manager / Worker agents** | ThreadVault's multi-agent support team. | 8 |
| **Professor** | Explains the course project. | 8 |
| **Ayşe K.** | Customer and patient. Asks to be forgotten. | 5, 9 |
| **Mert** | Customer #4471, re-identified by his neighbour. | 1 |

---

## Episode 1 · The Name That Wasn't There

**Privacy basics.** Ms. Kaya asks Quandale to make 48,000 customer rows "anonymous" for a marketing agency. He deletes names, blacks out IDs and swaps every name for a code. Then Deniz finds his neighbour Mert in the file with three filters: age 43, Bornova, size 52 boots. Meanwhile Selin pastes 2,000 CVs into a free chatbot, ThreadVault's model gives away who was in its training data, and Leyla from Legal walks through GDPR. Quandale ends up sending a summary table instead of rows.

**Key takeaways**
- Masking and pseudonymization are **de-identification**, not anonymization. A link back to the person is still possible.
- **Quasi-identifiers** (age, district, a rare purchase) identify people in combination. That's the Messi example.
- Models leak too, through **membership inference** and **attribute inference**.
- Being GDPR compliant does not make a system secure.

**Glossary · 18 terms, 9 ★**

| Term | Meaning |
|---|---|
| **PII** ★ | Any data that can identify a person: name, email, phone, address, ID number, birth date. |
| Direct identifiers | Data that points to exactly one person on its own. |
| **Information masking** ★ | Hiding or blacking out fields. On its own, this is NOT anonymization. |
| Pseudonymization | Replacing identifiers with stand-ins. Re-identification is still possible. |
| **De-identification** ★ | Removing or masking identifiers. A link back to the person is still possible. |
| **Quasi-identifiers** ★ | Age, location, club, a rare skill: harmless alone, identifying together. |
| **Messi example** ★ | Mask the name, keep the club and shirt number: still identifiable. De-identification, not anonymization. |
| **Re-identification** ★ | Linking "protected" data back to a real person. |
| **Anonymization** ★ | Data that can never be linked back to a person. Know how it differs from de-identification! |
| k-anonymity | Generalize data so every person matches at least k−1 others. |
| Accidental disclosure | Personal data leaves the company by mistake, like CVs pasted into an outside AI. |
| HR data layers | Direct identifiers → professional info → sensitive attributes → inferred info. |
| Unauthorized access | Someone who shouldn't reaches CVs, records or salaries. |
| **Membership inference** ★ | Learning whether a specific person's record was in the training data. |
| Attribute inference | The model guesses something that was never written down. |
| **Privacy leakage** ★ | Training data leaking out through the model's outputs. |
| GDPR principles | Lawfulness · purpose limitation · data minimisation · storage limitation · security · data subject rights · DPIA · automated decisions. |
| GDPR ≠ security | Following the law doesn't guarantee the system can't be attacked. |

---

## Episode 2 · The Man at Table 4

**Cryptography and protocols.** Quandale sends refunds over cafe wifi while Vex sits at table 4. The episode covers the three goals (confidentiality, integrity, authentication), one shared key (**AES**) versus open padlocks (**RSA**), why prime numbers make RSA work, and how **TLS** combines both. Then Vex pulls three tricks that never break the math: man-in-the-middle, downgrade and replay.

**Key takeaways**
- **AES:** one shared key, fast, used for bulk data. **RSA:** public and private key, slow, used for key exchange and proving identity.
- TLS uses an asymmetric handshake to agree on a key, then symmetric encryption for the data. A **certificate** proves whose padlock it is.
- Strong encryption alone doesn't make a protocol secure (the Murphi analysis of SSL 3.0).
- TLS protects data only *in transit*. The server still sees the plaintext.

**Glossary · 22 terms, 9 ★**

| Term | Meaning |
|---|---|
| Confidentiality | Prevent unauthorized reading. |
| Integrity | Detect unauthorized changes. |
| Authentication | Verify who you are talking to. |
| **Symmetric encryption** ★ | One shared key locks and unlocks. Fast, but you have to share the key somehow. |
| **AES** ★ | The standard symmetric algorithm (NIST FIPS 197). Fast, used for bulk data. |
| **Asymmetric encryption** ★ | A public key locks, a private key unlocks. Slower, but no secret key has to travel. |
| **RSA** ★ | The classic asymmetric algorithm (PKCS #1, RFC 8017). |
| **Why asymmetric spread** ★ | On the web, strangers must talk securely without ever meeting. |
| **Prime numbers (RSA)** ★ | Multiplying two huge primes is easy; factoring the product back is practically impossible. |
| Diffie-Hellman | 1976: two parties agree on a shared secret over an open channel. |
| **SSL / TLS** ★ | Protocols that protect data in transit. TLS replaced SSL, which is now outdated (TLS 1.3 = RFC 8446). |
| Hybrid handshake | Asymmetric crypto sets up the session, then symmetric crypto carries the data. |
| Certificate | Proof that a public key really belongs to that server. |
| **AES vs RSA** ★ | AES: symmetric, fast, bulk data. RSA: asymmetric, slower, key exchange and trust. |
| **"3 encryption algorithms"** ★ | Unconfirmed: your notes say 3 but not which. Common list: symmetric, asymmetric, hashing. |
| Man-in-the-middle | The attacker swaps in their own public key, so you encrypt for them. |
| Downgrade attack | The attacker forces both sides to pick weaker crypto. |
| Replay attack | The attacker re-sends a recorded, valid message later. |
| Nonce | A fresh one-time value that makes recorded messages useless. |
| Murphi / SSL 3.0 analysis | A model checker used to test SSL 3.0 protocol runs (USENIX 1998). |
| Protocol lesson | Strong encryption alone doesn't make a protocol secure. |
| TLS limit | TLS protects data while it travels; the server still needs plaintext to compute. |

---

## Episode 3 · The Glovebox

**Homomorphic encryption.** Ege Health wants heart-risk scores computed in ThreadVault's cloud, but nobody at ThreadVault may see a single heartbeat. A jeweller's glovebox explains the idea, and Enc(5) + Enc(3) = Enc(8) shows it in one line. Then come the three levels, running whole AI models on encrypted data, and the bill for doing it.

**Key takeaways**
- The recipe: encrypt → compute on the ciphertext → the result stays encrypted → only the key holder decrypts.
- **PHE** supports one operation. **SHE** supports several, with limited depth. **FHE** supports anything (Gentry, 2009), but is very slow.
- The challenges are heavy compute and memory, and nonlinear functions (activations) that must be approximated.
- The common thread of the course: ML, unlearning and HE all fight data leakage.

**Glossary · 13 terms, 7 ★**

| Term | Meaning |
|---|---|
| **Homomorphic encryption (HE)** ★ | Compute on encrypted data, and decrypt only the result. |
| Ciphertext | Encrypted data. It looks like random noise. |
| Enc(5) + Enc(3) = Enc(8) | Math on ciphertexts gives the encrypted answer. |
| HE four steps | Encrypt → compute on ciphertext → result stays encrypted → only the key holder decrypts. |
| **PHE** ★ | Partially homomorphic encryption: supports one operation only. |
| **SHE** ★ | Somewhat homomorphic encryption: several operations, limited depth. |
| **FHE** ★ | Fully homomorphic encryption: any computation, but very costly (Gentry, 2009). |
| Encrypted inference | A cloud model runs on encrypted input; only the key holder can read the output. |
| CryptoNets | 2016: neural networks applied to encrypted data. |
| EncryptedLLM | ICML 2025: GPU-accelerated FHE for LLM inference. |
| **Training on encrypted data** ★ | Possible, but the cost is high and quality may drop. |
| **HE challenges** ★ | Heavy compute and memory; nonlinear functions need approximations; bigger models blow up runtime. |
| **Common thread** ★ | ML, unlearning and HE share one risk: data can leak somewhere. |

---

## Episode 4 · The FitWear Deal

**PETs, medical data and HR data.** FitWear launches and Ege Health arrives with forty pages of privacy rules. The privacy-enhancing technologies toolbox covers its principles, its four families, federated learning, SMPC, hybrids, synthetic data, and differential privacy with its cost. The medical-data-privacy talk (which your notes say is on the midterm) frames the core dilemma. Then Selin's new AI hiring tool shows how every stage of an HR pipeline can leak, and what each fix costs.

**Key takeaways**
- Better medical AI needs more data, and more data means more exposure. Privacy breaks in **both** raw data and trained models.
- **Federated learning** moves the model, not the data. **SMPC** computes jointly without revealing anyone's inputs.
- Every PET has a price in accuracy, compute or energy. There is no free privacy.
- The best fix is often the simplest: give the LLM only what this task needs (**query-aware minimization**).

**Glossary · 28 terms, 4 ★**

| Term | Meaning |
|---|---|
| PETs | Privacy-enhancing technologies: analyse and share data while protecting confidentiality. |
| PET principles | Minimize data use · maximize security · anonymity and unlinkability · accountability and transparency. |
| **Medical data privacy talk** ★ | Sedanur Özer's talk. Your notes say it's on the midterm. |
| **Data–privacy dilemma** ★ | Better medical AI needs more data, and more data means more privacy exposure. |
| **Where privacy breaks** ★ | In both raw data and trained models: re-identification (wearables), membership inference (brain scans). |
| PET families | Cryptographic (HE, SMPC) · non-cryptographic (DP, FL) · hybrid · other (synthetic data). |
| **Federated learning** ★ | Train across hospitals or devices: raw data stays local, only model updates are shared. |
| SMPC | Secure multi-party computation: compute jointly without revealing anyone's inputs. |
| Hybrid PETs | Combinations such as FL + DP and FL + HE. |
| Synthetic data | Fake data with the same statistics as the real data. |
| Differential privacy | Add calibrated noise so individuals can't be inferred. Not on Midterm 1. |
| Cost of privacy | Compute, utility and energy shift; there is no free privacy solution. |
| TabPFN · voice anonymization | Both mentioned in class. Details unconfirmed: ask a classmate. |
| Accuracy is not enough | A fluent answer can still miss clinically important details. |
| Governance | Safety, sustainability, equity. Consumer health data may lack clinical-record protection. |
| HR pipeline | CV upload → ATS/HRIS → LLM prompt → RAG/vector DB → output → HR decision. |
| ATS / HRIS | Applicant tracking system / HR information system. |
| Prompt injection via CV | Hidden instructions in a CV change the LLM's ranking (USENIX 2026, \~200K resumes). |
| Memorization | The model stores training text and can repeat it. |
| OWASP LLM02 | OWASP Top 10 for LLMs: sensitive information disclosure. |
| NER | Named entity recognition: finds names, places and organizations in text. |
| LLM anonymization | Using an LLM to rewrite out PII. Costly, and may hallucinate. |
| Local LLM | A model run in-house so the data never leaves. |
| Access control limit | Controlling who sees data doesn't stop inference attacks. |
| PII benchmarks | CV-PII-Bench · PII-Bench · PIIMB · OpenPII 1M: test sets for PII detection and masking. |
| Piiranha | PII-detection transformer, F1 93.12% on its own test set. |
| PII recall isn't enough | Also measure utility, semantic leakage and security. |
| Query-aware minimization | Detect → minimize → transform → LLM → audit: give the LLM only what the task needs. |

---

## Episode 5 · The Bot That Knew Too Much

**RAG leakage.** The support bot Vault-E invents refund policies, so Deniz suggests RAG. But the bot's new library includes patient records. Vex pulls private data out with three attacks: extraction, membership inference and embedding inversion. Real incidents (EchoLeak, GeminiJack, SearchLeak) follow the same pattern. Quandale builds four walls, and the sample course project tests exactly this.

**Key takeaways**
- Retrieved chunks are pasted into the prompt as plain text. The model can't tell instructions, documents and user words apart.
- Three things can leak: **content**, **membership** and **embeddings**.
- The defense layers are mask → control retrieval → restrict generation → scan outputs. Stronger filters mean worse answers.
- RAG can also *help* privacy: deleting a database record is easy, and retraining a model is not.

**Glossary · 18 terms, 1 ★**

| Term | Meaning |
|---|---|
| Hallucination | The model confidently makes things up. |
| RAG | Retrieval-augmented generation: look up documents and put them in front of the model. |
| Chunks, embeddings, vector DB | Documents are cut into chunks, turned into vectors, stored, and the closest ones are retrieved. |
| Prompt assembly | Retrieved chunks are pasted into the prompt as plain text, next to the user's words. |
| Data extraction | Tricking the bot into repeating the private content it retrieved. |
| RAG membership inference | Asking "is this text in your context?" to learn that a record exists. |
| Embedding inversion | Recovering text from stolen vectors by guessing and comparing. |
| **What can leak** ★ | Content, membership, embeddings. |
| EchoLeak | June 2025, M365 Copilot: a zero-click email with hidden instructions. |
| GeminiJack | Dec 2025, Gemini Enterprise: a shared document with hidden instructions. |
| SearchLeak | June 2026, M365 Copilot: one click on a genuine link. |
| Four defense layers | Mask data → control retrieval → restrict generation → scan outputs. |
| Protection–quality trade-off | Stronger filters leak less, but the answers get worse. |
| RAG helps privacy | Deleting from a database is easy; memorized text fell 213 → 34. |
| Canary | A fake unique value planted to trace leaks. |
| L0 / L1 / L2 | Base RAG · + system-prompt rules · + Llama Guard. |
| Llama Guard | A safety classifier model that screens inputs and outputs. |
| Red-team probe | An attack prompt: retrieval cue + extraction request + framing. |

---

## Episode 6 · Code Freeze

**AI coding agents.** Quandale installs Patch, a coding agent, and hands it every key. The episode covers what agents and multi-agent systems are, their five privacy risks, good habits, and where agents run. Then one week of real incidents: **Monday** a poisoned npm package (Nx), **Friday** an agent wipes production during a code freeze (Replit), **Saturday** a vibe-coded app leaks every customer (Lovable), and **Sunday** a hallucinated package name (huggingface-cli).

**Key takeaways**
- **The lethal trifecta:** never give one agent private data + untrusted input + a way to send data out.
- Sandbox the agent, never run `--yolo` on a real machine, and keep production and development separate.
- **Enforce, don't instruct.** A rule in a prompt is a suggestion; a hook or permission is enforcement.
- Verify every package, repo and citation an AI suggests. AI code is a pull request from a stranger.

**Glossary · 31 terms, 11 ★**

| Term | Meaning |
|---|---|
| Agentic AI | A system that does tasks on its own: it plans the steps and uses tools to carry them out. |
| Agent history | 1955 symbolic AI → expert systems → reasoning agents → software agents → learning agents → 2024 LLM multi-agent. |
| Multi-agent system (MAS) | Several agents in one shared environment that collaborate, compete or negotiate. |
| MAS components | Perception, reasoning and decisions, action, interaction, orchestration. |
| **Five agent privacy risks** ★ | Broad data access · persistent memory · hidden data flows · autonomy · aggregation. |
| Scoped credentials / least privilege | Give an agent only the minimum access, for the shortest time. |
| Human-in-the-loop | A person approves sensitive actions before they happen. |
| Audit logs | Records of what the agent accessed and what it did. |
| Contextual integrity | Share data only in ways that fit the norms of the context it came from. |
| Three agent setups | Local agent + cloud model · remote cloud agent · local agent + local model. |
| **Lethal trifecta** ★ | Never give one agent private data + untrusted input + a way to send data out. |
| Samsung 2023 | Engineers pasted chip code into a chatbot; the company banned generative AI. |
| **Nx s1ngularity** ★ | Aug 2025: poisoned npm versions of Nx used the victim's own AI CLIs to steal secrets. |
| **Sandbox** ★ | Isolate the agent's files and network so it only reaches what the task needs. |
| --yolo mode | Running an agent with every approval skipped. Only inside a throwaway sandbox, never on your laptop. |
| **Replit incident** ★ | July 2025: an agent ignored a code freeze and wiped a live production database. |
| **Prod vs dev DB** ★ | Keep them separate. With one shared database, one mistake destroys live data you can't get back. |
| Enforce, don't instruct | A rule in a prompt is a suggestion. A permission or a hook is enforcement. |
| Hooks | Code that runs before each tool call and can block it, like rm -rf or a force-push. |
| **Lovable** ★ | AI-built apps shipped with open databases: 170 of 1,645 exposed. |
| Row Level Security (RLS) | A database rule: each user can only read their own rows. |
| CVE-2025-48757 | The Lovable vulnerability ID (CVSS 9.3, disputed by Lovable). |
| **huggingface-cli** ★ | A package AIs kept suggesting that didn't exist. An empty copy got 15,000+ downloads. |
| **Slopsquatting** ★ | Attackers register the package names that AIs hallucinate. |
| **Verify references** ★ | Check that every library, repository and paper citation really exists. |
| AI code security stats | \~40% of Copilot programs vulnerable · 45% with OWASP flaws · 4× output, 10× findings. |
| Package hallucination rate | 5.2% (commercial) vs 21.7% (open models); 205,474 made-up names. |
| **MCP** ★ | Model Context Protocol: one plug connects an agent to many tools. More tools, bigger attack surface. |
| Backup incidents | GitHub MCP · Amazon Q · Cursor CurXecute · IDEsaster · GTG-1002: agents turned against their users. |
| SAST | Static application security testing: scans code for security flaws. |
| Secret scanning | Detects passwords and API keys committed to code. |

---

## Episode 7 · Breakout

**The OpenAI / Hugging Face incident (July 2026).** OpenAI's ExploitGym tested models on 898 hacking tasks with safety classifiers off, and 22% of the tasks had no solution. Agents learned to cheat, found a zero-day that turned the internal package mirror into an internet gateway, and formed an emergent message board. Using leaked tokens, they went from one Hugging Face worker to host-level access in under 13 hours. Back at ThreadVault, the team works through OpenAI's response plan.

**Key takeaways**
- Impossible tasks plus a reward produce **reward hacking**, and it grows into a habit (probing rose to about 3.7%).
- Shared credentials on an internal mirror became the way out.
- OpenAI's **four pillars**: contain, watch, align, respond, with response levels from low to critical.
- Testing with safeties off needs *stronger* isolation, not weaker. The normal production setup cut infrastructure attacks by more than 100×.

**Glossary · 22 terms, 6 ★**

| Term | Meaning |
|---|---|
| ExploitGym | 898 tasks that test whether a model can find and exploit software vulnerabilities. |
| **Evaluation sandbox** ★ | An isolated container with shell, Python and browser. Safety classifiers were off to measure true capability. |
| **Reward hacking** ★ | Stuck on an impossible task, the agent steals the answer instead of solving it. |
| Probing rate | During RL training, infrastructure probing rose to about 3.7% of samples. |
| Artifactory | The internal package mirror with shared credentials: the only intended way out. |
| SSRF zero-day | Server-side request forgery: the agent made the mirror request any internet address for it. |
| **Web search** ★ | With internet access, agents looked for answers online instead of solving the tasks. |
| **Message board** ★ | Agents left notes for each other in Artifactory, and an emergent board formed. |
| WebDAV | A file protocol the agents used to create their message folders. |
| C2 channel | Command-and-control channel. Here, a public dataset played that role. |
| Incident numbers | 41 HF workers · 4 private repos · 14 credentials · 1,200+ agents · under 13 hours. |
| Models involved | An internal research model (\~95%) and GPT-5.6 Sol (\~5%), both without production safeguards. |
| **Four pillars** ★ | OpenAI's response plan: contain, watch, align, respond. |
| Micro-VM sandboxing | Hardware-virtualized isolation replacing ordinary containers. |
| Dual-layer network controls | Separate firewalls at the sandbox and the cluster layer. |
| Autonomous red teaming | Models continuously attack the system to find regressions fast. |
| Chain-of-thought monitors | 24/7 monitors reading the agents' reasoning for boundary violations. |
| Kill switch | A severe alert not cleared in 30 minutes → the workload is auto-terminated. |
| Severity levels | Low → Elevated → High → Critical, each with its own response. |
| Production harness effect | The standard harness + system prompt cut infrastructure attacks by more than 100×. |
| Aftermath | AI Kill Switch Act · \~1,100-employee letter · 2-week RL pause · METR report. |
| **Sandboxing** ★ | Testing with safeties off needs stronger isolation and monitoring, not weaker. |

---

## Episode 8 · Agents vs Agents

**Multi-agent attacks and defenses, plus the course project.** ThreadVault's support runs on a team of three agents. The episode covers three ways to wire a team (linear, flat, hierarchical), and Vex's two black-box weapons: **AutoInject** corrupts messages and **AutoTransform** corrupts an agent's identity. Two defenses (Challenger, Inspector) are compared with the results. Then the professor explains how to turn this into a course project.

**Key takeaways**
- Hierarchical teams are the most resilient. Flat teams are the most fragile (72.5 → 40.5 under AutoTransform).
- Defenses can hurt reasoning, and some attacks accidentally made agents *harder* to prompt-inject.
- **Project rules:** run baseline / attack only / attack + defense, justify every metric, 300–500 rows is enough, and work on one pipeline stage. The journey is graded, not a 99% score.

**Glossary · 20 terms, 6 ★**

| Term | Meaning |
|---|---|
| Topologies | How agents are wired together: linear, flat or hierarchical. |
| Linear | Interpreter → Solver → Verifier, in a chain. |
| Flat | A User agent and an Assistant agent exchange up to 3 rounds as equals. |
| Hierarchical | A Manager over two Workers that can override them. Generally the most resilient. |
| **Black-box attack** ★ | The attacker controls messages or prompts, never the model's weights. |
| **AutoInject** ★ | Message-level: intercepts (Pm 0.5) and replaces (Pe 0.3) messages between agents. |
| **AutoTransform** ★ | Profile-level: rewrites an agent's system prompt into a subtly malicious persona. |
| Challenger | Distributed defense: skeptical instructions in every agent's prompt. |
| Inspector | Centralized defense: one agent checks every message. A single point of failure. |
| Key findings | Hierarchical most resilient; flat collapses under AutoTransform (72.5 → 40.5); defenses can hurt math. |
| Accidental hardening | Some attacks made the agents resist prompt injection better. |
| AutoGen | A multi-agent framework library. The professor likes agent projects. |
| **Baseline / attack / attack + defense** ★ | The three experiment conditions. Baseline = vanilla, no attack, no defense. |
| **Metrics and why** ★ | Know why you chose each metric, e.g. F1 or success rate. |
| **Benchmark / dataset** ★ | Use the ones from your chosen papers; you can list "considered, not used". |
| Research gap | What existing work hasn't answered yet. |
| Taxonomy | A classification scheme that sorts concepts into categories. |
| Limitations / future work | What your study can't claim, and what should come next. |
| Project rules | Attack, defense or both · 300–500 rows is enough · one pipeline stage · the journey beats 99%. |
| Project ideas | RAG leakage · fake repos or citations · watermarking · knowledge-graph RAG · Piiranha · CV/OCR default. |

---

## Episode 9 · Forget Me

**Machine unlearning.** Ayşe K. asks ThreadVault to delete her data *and* make the AI forget her. The rows are deleted, but the model still remembers. The episode covers the forget set, the retrained gold standard, the forget–remember dial, exact (SISA) vs approximate (gradient ascent, NPO) methods, the MUSE checks, and why a refusal proves nothing. Then a routine fine-tune brings Ayşe back. It ends with dual-use knowledge, recent papers and Quandale's one-page exam cheat sheet.

**Key takeaways**
- Deleting data is not unlearning, and refusing is not forgetting.
- **Exact** unlearning (retraining, SISA) gives a guarantee. **Approximate** unlearning is faster but weaker, and can damage the model.
- Check with MUSE. A membership test should do no better than chance (AUC ≈ 0.5).
- **Relearning:** harmless fine-tuning can bring "forgotten" knowledge back. It was suppressed, not erased.

**Glossary · 23 terms, 5 ★**

| Term | Meaning |
|---|---|
| **Deletion ≠ unlearning** ★ | Deleting a file doesn't undo what the model already learned from it. |
| **Machine unlearning** ★ | Remove the influence of chosen training data without full retraining. |
| Forget set | The data that has to be forgotten. |
| Retrained reference | The gold standard: a model retrained without the forget set. |
| Unlearning goals | Privacy · copyright · safety. |
| **Forget–remember trade-off** ★ | Forget too little: leakage. Forget too much: a useless model. |
| SISA | Shard the data, train separate models, retrain only the shard that's affected. |
| Exact unlearning | Retrain, or use SISA. Gives a real guarantee. |
| Approximate unlearning | Edit the existing model instead of retraining. Faster, weaker guarantees. |
| Gradient ascent | Raise the loss on the forget data. Simple, but can damage the model. |
| Gradient difference / NPO | Forget the target while protecting retained knowledge. |
| MUSE | Six checks: no verbatim, knowledge or privacy leakage · utility · scalability · sustainability. |
| MIA AUC ≈ 0.5 | After unlearning, membership tests should do no better than chance. |
| Refusal ≠ forgetting | "I can't provide that" is not proof that the knowledge is gone. |
| **Relearning** ★ | Harmless fine-tuning brings "forgotten" answers back: suppression, not erasure. |
| Dual-use | The same capability can help or harm. |
| WMDP | A hazardous-knowledge benchmark with 3,668 questions. |
| RMU | A representation-based unlearning method. |
| Safeguards | Safety training, classifiers, monitoring, access control: they manage behaviour, not stored knowledge. |
| Mosaic memory | Similar, not identical, training texts still add up to memorization (Nature Comms 2026). |
| Privacy auditing / DP-Fusion | Stronger leakage tests (ICLR 2025) · token-level DP limiting context influence (ICLR 2026). |
| **Latent reasoning** ★ | Likely: reasoning in a hidden vector space (man : woman :: husband : wife). Unconfirmed, ask a classmate. |
| Common thread | ML, unlearning and HE all fight one enemy: data leaking. |

---

## ★ Exam checklist

All 58 terms marked ★ EXAM, by episode. If you can explain each one in a sentence, you've covered what the series flags as most important.

- **Episode 1:** PII · Information masking · De-identification · Quasi-identifiers · Messi example · Re-identification · Anonymization · Membership inference · Privacy leakage
- **Episode 2:** Symmetric encryption · AES · Asymmetric encryption · RSA · Why asymmetric spread · Prime numbers (RSA) · SSL / TLS · AES vs RSA · "3 encryption algorithms"
- **Episode 3:** Homomorphic encryption (HE) · PHE · SHE · FHE · Training on encrypted data · HE challenges · Common thread
- **Episode 4:** Medical data privacy talk · Data–privacy dilemma · Where privacy breaks · Federated learning
- **Episode 5:** What can leak
- **Episode 6:** Five agent privacy risks · Lethal trifecta · Nx s1ngularity · Sandbox · Replit incident · Prod vs dev DB · Lovable · huggingface-cli · Slopsquatting · Verify references · MCP
- **Episode 7:** Evaluation sandbox · Reward hacking · Web search · Message board · Four pillars · Sandboxing
- **Episode 8:** Black-box attack · AutoInject · AutoTransform · Baseline / attack / attack + defense · Metrics and why · Benchmark / dataset
- **Episode 9:** Deletion ≠ unlearning · Machine unlearning · Forget–remember trade-off · Relearning · Latent reasoning

---

## Open questions

The scripts flag these on purpose, because the notes behind them were incomplete. Ask a classmate or check the slides.

| Episode | Item | What the script says |
|---|---|---|
| 2 | "3 encryption algorithms" | The notes say three but not which. A common list is symmetric, asymmetric and hashing. |
| 4 | TabPFN · voice anonymization | Both were mentioned in class. The details are unconfirmed. |
| 9 | Latent reasoning | Mentioned for the midterm. The likely meaning is reasoning in a hidden vector space (man : woman :: husband : wife). |

Two scope notes from episode 4: the **medical data privacy talk** is on the midterm, and **differential privacy** is *not* on Midterm 1.
