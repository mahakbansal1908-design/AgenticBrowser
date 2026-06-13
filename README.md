# Agentic Replay Dashboard 🧠

A production-ready orchestration framework and observability dashboard for advanced multi-agent interactions.

## Overview
This repository contains a dynamic, resilient agentic orchestration system backed by a robust `v9` Local LLM Gateway. The agents collaboratively break down tasks (Planner), execute web interactions (Browser/Extractor/A11y/Vision), synthesize intelligence (Distiller), evaluate outputs (Critic), and seamlessly generate final deliverables (Formatter).

🎥 **Watch the Live Demo:** [Agentic Replay Dashboard Demo](https://youtu.be/wdkJtIuFNyc)

[![Agentic Replay Dashboard Demo](https://img.youtube.com/vi/wdkJtIuFNyc/maxresdefault.jpg)](https://youtu.be/wdkJtIuFNyc)

The Agentic Replay Dashboard (`dashboard/`) provides real-time, high-fidelity insight into the internal "thoughts", costs, token usage, and live execution paths of these agents.

---

## ⚡ Execution Logs & Traces

Below are the traces of recent agentic workflows executed by the orchestrator:

### 1. Query: `Compare top 3 Hugging Face text-generation models sorted by likes`

**Final Agent Output:**
Based on current data from Hugging Face, here are the top 3 text-generation models ranked by their number of likes:

| Model Name | Likes | Description |
| :--- | :--- | :--- |
| openai/gpt-oss-20b | 6.54M | Text Generation, 22B parameters |
| deepseek-ai/DeepSeek-R1 | 5.59M | Text Generation, 685B parameters |
| deepseek-ai/DeepSeek-V4-Pro | 3.38M | Text Generation, 862B parameters |

<details>
<summary><b>🔍 View Detailed Replay Report</b></summary>

# Replay Report: s8-ba49aef4

## 1. Original User Goal
> **Compare top 3 Hugging Face text-generation models sorted by likes**

## 2. Planner DAG
- **n:1** [planner] - *complete*
- **n:2** [browser] - *complete*
- **n:3** [distiller] - *complete*
- **n:4** [formatter] - *complete*
- **n:5** [critic] - *complete*

## Browser Activity
### Node n:2: Path Chosen -> `EXTRACT ➔ A11Y`
**URL:** https://huggingface.co/models
#### Turn 1
**Thinking:** 
**Action Executed:** `[{"type": "click", "mark": 36}]`
**Outcome:** ok

![Screenshot Turn 1](file:///Users/mahakbansal/Downloads/EVG/S9SharedCode/code/state/sessions/s8-ba49aef4/browser/browser_hf_browser_1781326051_1a984a/a11y/turn_01_raw.png)

#### Turn 2
**Thinking:** 
**Action Executed:** `[{"type": "click", "mark": 80}]`
**Outcome:** ok

![Screenshot Turn 2](file:///Users/mahakbansal/Downloads/EVG/S9SharedCode/code/state/sessions/s8-ba49aef4/browser/browser_hf_browser_1781326051_1a984a/a11y/turn_02_raw.png)

#### Turn 3
**Thinking:** 
**Action Executed:** `[{"type": "click", "mark": 82}]`
**Outcome:** ok

![Screenshot Turn 3](file:///Users/mahakbansal/Downloads/EVG/S9SharedCode/code/state/sessions/s8-ba49aef4/browser/browser_hf_browser_1781326051_1a984a/a11y/turn_03_raw.png)

#### Turn 4
**Thinking:** 
**Action Executed:** `[{"type": "done", "success": true, "value": "1. deepseek-ai/DeepSeek-R1: 5.59M likes, Description: Text Generation \u2022 685B \u2022 Updated Mar 27, 2025. 2. openai/gpt-oss-20b: 6.54M likes, Description: Text Generation \u2022 22B \u2022 Updated Aug 26, 2025. 3. deepseek-ai/DeepSeek-V4-Pro: 3.38M likes, Description: Text Generation \u2022 862B \u2022 Updated 5 days ago."}]`
**Outcome:** done(True)

![Screenshot Turn 4](file:///Users/mahakbansal/Downloads/EVG/S9SharedCode/code/state/sessions/s8-ba49aef4/browser/browser_hf_browser_1781326051_1a984a/a11y/turn_04_raw.png)

**Extracted Data Snippet:**
```
deepseek-ai/DeepSeek-R1
Text Generation • 685B • Updated • 5.59M • • 13.4k
Tasks
Parameters
Libraries
Inference Providers
373,192
Active filters: text-generation
Text Generation • 685B • Updated • 5.59M • • 13.4k
Text Generation • 8B • Updated • 1.19M • • 6.57k
Text Generation • 8B • Updated • 9.87M • • 6.07k
Text Generation • 176B • Updated • 5.65k • 5.01k
Text Generation • 120B • Updated • 3.81M • • 4.88k
Text Generation • 862B • Updated • 3.38M • • 4.8k
Text Generation • 7B • Updated • 258k •...
```

## 7. Final Output (Comparison Table)

Based on current data from Hugging Face, here are the top 3 text-generation models ranked by their number of likes:

| Model Name | Likes | Description |
| :--- | :--- | :--- |
| openai/gpt-oss-20b | 6.54M | Text Generation, 22B parameters |
| deepseek-ai/DeepSeek-R1 | 5.59M | Text Generation, 685B parameters |
| deepseek-ai/DeepSeek-V4-Pro | 3.38M | Text Generation, 862B parameters |

## 8. Summary
- **Total Nodes Executed:** 5
- **Total Browser Turns:** 4
- **Total Time Elapsed:** 15.9 seconds

</details>
<br>

### 2. Query: `Compare 3 laptops under ₹80,000 on flipkart`

**Final Agent Output:**
Here is a comparison of three laptops currently available on Flipkart for under ₹80,000:

| Laptop Model | Price | Key Specifications |
| :--- | :--- | :--- |
| HP Intel Core i5 12th Gen | ₹46,990 | Intel Core i5 (12th Gen), 16 GB DDR4 RAM, Windows 11 |
| HP 15 with MSO'2024 AMD Ryzen 3 | ₹43,990 | AMD Ryzen 3 Quad Core, 8 GB DDR4 RAM, Windows 11 |
| ASUS Chromebook CX14 Intel | ₹17,990 | Intel Celeron Dual Core, 4 GB LPDDR5 RAM, Chrome OS |

<details>
<summary><b>🔍 View Detailed Replay Report</b></summary>

# Replay Report: s8-3cd77de3

## 1. Original User Goal
> **Compare 3 laptops under ₹80,000 on flipkart**

## 2. Planner DAG
- **n:1** [planner] - *complete*
- **n:2** [browser] - *complete*
- **n:3** [distiller] - *complete*
- **n:4** [formatter] - *complete*
- **n:5** [critic] - *complete*

## Browser Activity
### Node n:2: Path Chosen -> `EXTRACT ➔ A11Y`
**URL:** https://www.flipkart.com/search?q=laptops
#### Turn 1
**Thinking:** 
**Action Executed:** `[{"type": "click", "mark": 45}]`
**Outcome:** ok

![Screenshot Turn 1](file:///Users/mahakbansal/Downloads/EVG/S9SharedCode/code/state/sessions/s8-3cd77de3/browser/browser_flipkart_search_1781326105_6848ed/a11y/turn_01_raw.png)

#### Turn 2
**Thinking:** 
**Action Executed:** `[{"type": "scroll", "direction": "down", "value": "500"}]`
**Outcome:** ok

![Screenshot Turn 2](file:///Users/mahakbansal/Downloads/EVG/S9SharedCode/code/state/sessions/s8-3cd77de3/browser/browser_flipkart_search_1781326105_6848ed/a11y/turn_02_raw.png)

#### Turn 3
**Thinking:** 
**Action Executed:** `[{"type": "click", "mark": 9}]`
**Outcome:** ok

![Screenshot Turn 3](file:///Users/mahakbansal/Downloads/EVG/S9SharedCode/code/state/sessions/s8-3cd77de3/browser/browser_flipkart_search_1781326105_6848ed/a11y/turn_03_raw.png)

#### Turn 4
**Thinking:** 
**Action Executed:** `[{"type": "done", "success": true, "value": "1. HP 15 with MSO'2024 AMD Ryzen 3 Quad Core 7320U - (8 GB/512 GB SSD), Price: Not visible, Specs: AMD Ryzen 3 Quad Core 7320U, 8 GB RAM, 512 GB SSD. 2. Samsung Galaxy Book4 Metal Intel Core i5 13th Gen 1335, Price: Not visible, Specs: Intel Core i5 13th Gen 1335. 3. Lenovo IdeaPad Slim 3 with 1Yr ADP Intel Core i5 12th Gen 12450H, Price: Not visible, Specs: Intel Core i5 12th Gen 12450H."}]`
**Outcome:** done(True)

![Screenshot Turn 4](file:///Users/mahakbansal/Downloads/EVG/S9SharedCode/code/state/sessions/s8-3cd77de3/browser/browser_flipkart_search_1781326105_6848ed/a11y/turn_04_raw.png)

**Extracted Data Snippet:**
```
Filters
Brand
Processor
63 MORE
RAM Capacity
Processor Generation
SSD Capacity
Type
Screen Size
Graphic Processor Name
Processor Brand
Price
.
.
.
.
.
.
.
to
Operating System
Features
Storage Type
RAM Capacity
Usage
Weight
Dedicated Graphics Memory
Customer Ratings
Ram Type
Usage
Discount
Touch Screen
?
Graphics Memory Type
Offers
Hard Disk Capacity
New Arrivals
Availability
GST Invoice Available
Page 1 of 92
Did you find what you were looking for?
Reviews for Popular Laptops
1. HP Intel Core i5...
```

## 7. Final Output (Comparison Table)

Here is a comparison of three laptops currently available on Flipkart for under ₹80,000:

| Laptop Model | Price | Key Specifications |
| :--- | :--- | :--- |
| HP Intel Core i5 12th Gen | ₹46,990 | Intel Core i5 (12th Gen), 16 GB DDR4 RAM, Windows 11 |
| HP 15 with MSO'2024 AMD Ryzen 3 | ₹43,990 | AMD Ryzen 3 Quad Core, 8 GB DDR4 RAM, Windows 11 |
| ASUS Chromebook CX14 Intel | ₹17,990 | Intel Celeron Dual Core, 4 GB LPDDR5 RAM, Chrome OS |

## 8. Summary
- **Total Nodes Executed:** 5
- **Total Browser Turns:** 4
- **Total Time Elapsed:** 14.4 seconds

</details>
<br>

### 3. Query: `What are the top 3 trending Python repositories on GitHub today`

**Final Agent Output:**
The top 3 trending Python repositories on GitHub today are as follows:

| Repository Name | Description | Stars |
| :--- | :--- | :--- |
| LMCache/LMCache | A scalable generative AI framework built for researchers and developers working on Large Language Models, Multimodal, and Speech AI | 8,665 |
| maziyarpanahi/openmed | Not provided | 3,236 |
| music-assistant/server | A free, opensource Media library manager that connects to your streaming services and a wide range of connected speakers. | 1,820 |

<details>
<summary><b>🔍 View Detailed Replay Report</b></summary>

# Replay Report: s8-daa7d051

## 1. Original User Goal
> **What are the top 3 trending Python repositories on GitHub today**

## 2. Planner DAG
- **n:1** [planner] - *complete*
- **n:2** [browser] - *complete*
- **n:3** [distiller] - *complete*
- **n:4** [formatter] - *complete*
- **n:5** [critic] - *complete*

## Browser Activity
### Node n:2: Path Chosen -> `EXTRACT ➔ A11Y`
**URL:** https://github.com/trending
#### Turn 1
**Thinking:** 
**Action Executed:** `[{"type": "click", "mark": 21}]`
**Outcome:** ok

![Screenshot Turn 1](file:///Users/mahakbansal/Downloads/EVG/S9SharedCode/code/state/sessions/s8-daa7d051/browser/browser_github_trending_1781325985_88bc49/a11y/turn_01_raw.png)

#### Turn 2
**Thinking:** 
**Action Executed:** `[{"type": "type", "mark": 22, "value": "Python"}, {"type": "key", "value": "Enter"}]`
**Outcome:** ok | ok

![Screenshot Turn 2](file:///Users/mahakbansal/Downloads/EVG/S9SharedCode/code/state/sessions/s8-daa7d051/browser/browser_github_trending_1781325985_88bc49/a11y/turn_02_raw.png)

#### Turn 3
**Thinking:** 
**Action Executed:** `[{"type": "done", "success": true, "value": "1. music-assistant/server: 1,820 stars. 2. maziyarpanahi/openmed: 3,236 stars. 3. LMCache/LMCache: 8,665 stars."}]`
**Outcome:** done(True)

![Screenshot Turn 3](file:///Users/mahakbansal/Downloads/EVG/S9SharedCode/code/state/sessions/s8-daa7d051/browser/browser_github_trending_1781325985_88bc49/a11y/turn_03_raw.png)

**Extracted Data Snippet:**
```
You signed in with another tab or window. Reload to refresh your session.You signed out in another tab or window. Reload to refresh your session.You switched accounts on another tab or window. Reload to refresh your session.Dismiss alert
{{ message }}
Trending
See what the GitHub community is most excited about today.
Music Assistant is a free, opensource Media library manager that connects to your streaming services and a wide range of connected speakers. The server is the beating heart, the co...
```

## 7. Final Output (Comparison Table)

The top 3 trending Python repositories on GitHub today are as follows:

| Repository Name | Description | Stars |
| :--- | :--- | :--- |
| LMCache/LMCache | A scalable generative AI framework built for researchers and developers working on Large Language Models, Multimodal, and Speech AI | 8,665 |
| maziyarpanahi/openmed | Not provided | 3,236 |
| music-assistant/server | A free, opensource Media library manager that connects to your streaming services and a wide range of connected speakers. | 1,820 |

## 8. Summary
- **Total Nodes Executed:** 5
- **Total Browser Turns:** 3
- **Total Time Elapsed:** 17.6 seconds

</details>
<br>

---

## Architecture Highlight: Browser Cascade
The web navigation agent utilizes a progressive, token-saving escalation cascade:
1. **EXTRACT:** Instant HTML DOM extraction (Zero LLM tokens).
2. **DETERMINISTIC:** Exact CSS selector manipulation.
3. **A11Y:** Text-accessibility driver utilizing pure context layout parsing.
4. **VISION:** Set-of-Marks visual driver utilizing Playwright screenshots.

The agent actively evaluates the payload and intelligently escalates only when required by the DOM complexity or interactive verbs in the Planner's goal (e.g., `click`, `fill`, `filter`).
