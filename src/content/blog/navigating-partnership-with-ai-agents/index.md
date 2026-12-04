---
title: "Navigating partnership with AI agents and assistants"
subtitle: "Modes and approaches for maintaining conscious personal alignment"
date: "2026-12-04"
substack: "https://brandonmarkuswooding.substack.com/p/navigating-partnership-with-ai-agents"
tags: ["agents", "agentic engineering", "vibecoding"]
---

I am among the first generation of master’s students in computer science to have access to truly capable AI assistance during my studies – products that could meaningfully support with coding, research and writing like never before. Even the word ‘support’ there drastically understates how much of the work today’s AI can replace. Throughout my degree, and especially in the process of writing my thesis project, I had to consider consciously how I wanted to leverage the available tools. They’re a part of life now, and I need to be able to use them effectively to work at the frontier of technology. At the same time, I don’t want to lean on AI so much that I lose ownership of my work, compromise its quality, or forfeit the chance to grow and learn personally.

Therefore, alongside my studies designing, developing and evaluating AI systems, I have also been on a journey of discovery on how to partner with AI agents and assistants successfully. This journey has been informed both by personal experience and by conversations with and observations of developers in industry. The latter reveals two major parties: the [AI-pilled](https://www.sofokus.com/ai-glossary/ai-pilled/) – engineers at startups that are excited to brag that >90% of their code is written by agents \[[1](https://techcrunch.com/2025/03/06/a-quarter-of-startups-in-ycs-current-cohort-have-codebases-that-are-almost-entirely-ai-generated/)\] \[[2](https://claude.dev/blog/solving-code-review-at-anthropic/)\] \[[3](https://www.greptile.com/content-library/how-to-detect-ai-generated-code)\]; and the AI sceptics – seasoned engineers who believe that agent-driven development leads to [slop](https://www.merriam-webster.com/dictionary/slop) [codebases](https://gist.github.com/dexhorthy/4cc96f01be5b1208519e75dad250a948). Living in the AI echo chamber, it’s easy to underestimate the number of sceptics, but there are many \[[4](https://www.reddit.com/r/antiai/comments/1wx1cw9/ai_now_writing_code_that_humans_cant_even/)\] \[[5](https://www.reddit.com/r/ClaudeAI/comments/1wm5c21/i_am_done_with_this_shit/)\] \[[6](https://www.reddit.com/r/antiai/comments/1wvuox8/im_so_tired_of_how_little_pushback_there_is/)\]. And lately, even many AI-pilled developers are defecting to become more sceptical – or at least more nuanced – in how they embrace AI \[[7](https://blog.bustikiller.com/2026/09/25/one-month-without-ai.html)\] \[[8](https://www.pascal-poredda.com/blog/is-ai-making-me-dumber)\] \[[9](https://chriskiehl.com/article/it-is-still-ok-to-enjoy-programming)\].

I synthesised my reflections and learnings into a framework which I now use to guide my use of AI – helping me decide when and how I use it while maintaining alignment with personal objectives. I think that it’s a helpful framework for anyone who wants to benefit from AI-accelerated productivity without losing their way. My descriptions are based on coding, since it is the easiest application to consider, with mature agentic products and a rich discourse, but the framework stands for other domains like research, writing and pretty much anything else you can partner with AI agents and assistants to accelerate.

I propose two principles:

1.  There is **a spectrum of approaches** to coding agent reliance, and each approach has its place in the evolving landscape of software development.
    
2.  There is **a range of modes** a developer can operate in, and these influence where on the spectrum they should find themselves.
    

The starting point is clarity on personal priorities at a given time. Is it absolute speed? Is it total control? Is it a sustainable high-quality output? What do I really want to achieve? This answers what *MODE* you should be operating in. Once you understand that, the appropriate *APPROACH* becomes much clearer, and the task becomes sticking to it. If you consciously maintain the approach aligned to the mode you’re in, your AI partnership will be effective. If you are unconscious of your mode, it’s easy to drift into an approach that is counter to your ambition.

![](./image-1.png "Framework: modes and approaches for coding with AI agents. ©brandonwooding")

# Approaches to coding with agents

### Vibecoding:

The agent is largely in the driver’s seat. The developer describes an outcome, not an approach, and relies nearly entirely on the agent to make implementation decisions and assumptions. This mode can get from zero to ninety very quickly, the success of which some developers have described as a gambling-like hit \[[10](https://notes.visaint.space/ai-coding-is-gambling/)\]. However, with little understanding of what engineering trade-offs were made and their rationale, it can be difficult to achieve the next few nines, and the product may be unsustainable in the long term.

During my thesis project, I had weekly meetings with my supervisor to discuss progress. There were weeks – especially early on – where my implementation progress was lagging, and I would vibecode bits to have something to show beyond research. While it looked like progress, when I was questioned/scrutinised on the details of my code’s mechanisms, trade-offs, and error handling, I drew a blank. Anyone who actually put thought into the space understood that there were certain elements that required a considered and deliberate approach. After admitting my AI-assisted shortcuts to my supervisor, he pressed me to understand that at the end of it, I am responsible for the code on my project, and I should understand every line, and every mechanism.

## Agentic Engineering:

The developer is largely in the driving seat, making decisions both about what is built and how it is built, but relying on the agent to write the implementation. This mode requires a lot more effort and knowledge from the engineer, and typically involves more discourse with the agent before each implementation. Matt Pocock’s `/grill-me` skill \[[11](https://www.aihero.dev/skills-grill-me)\], for example, requires the developer to articulate a deep understanding of what they want built before the agent starts implementing. Slower definitely than vibecoding, but faster than hand-written code, and the developer maintains understanding.

Toward the end of my thesis project, I had to build out a lot of experiments quickly. I had a deep understanding of exactly what needed to be done, including modular mechanisms that would be consistent across experiments. I worked with the coding agent to build these experiments up, from the common components into the individual experiments. I did not read every line of code, but I am confident in describing how the codebase works.

## AI-assisted coding:

The developer drives and implements, deciding when to bring in AI assistance for brainstorming, code suggestions, and debugging. This is pretty much hand-written code, with the agent playing the role of an expert engineer to consult.

After I was reprimanded for my vibecoding, this is the approach I fell into for my thesis project. I restarted my codebase, and progress felt very slow, but the deliberate control over all decisions was really important for my learning and understanding. After spending time building the foundations of the codebase with this approach, I felt far better equipped to move faster on the future extensions.

## Manual coding:

All code is hand-written by the developer; near zero AI. No agents, just people; the way it once was.

This was my approach for most modules in my master’s program, since the point was not to produce the highest quality of code, or to build a lot of features. It was to learn, and so I did not want to outsource any of the thinking.

# Developer modes

## Hobby mode:

Hobby projects are not for commercial value, have minimal robustness requirements – don’t expect many concurrent users or availability and security guarantees. In these cases, internal tradeoffs are not as important as speed to outcomes, and perfection is optional. Well suited for vibecoding.

## Ship mode:

There are times in real projects where you just need to ship features quickly – like when I was reaching the end of my thesis, and needed to pump out experiments. Some components require detailed oversight into how they’re implemented, and some things just need to be implemented as fast as they can reliably be. In this mode, you should find yourself in between agentic engineering and vibecoding. There will always be a temptation to give in to full vibecoding; it’s balanced by a requirement to maintain ownership of the code and tradeoffs while moving at speed. Credit to Recurse for their own perspective on this \[[12](https://www.recurse.com/blog/191-developing-our-position-on-ai)\].

## Core mode:

Outside of a relentless shipping velocity, where quality (functionality, security, efficiency, assumptions, modularity) matters a lot, this is a mode for conscious engineering. I use this mode especially when building foundations and where maintenance and extensibility are important. In this mode, you should find yourself in between AI-assisted coding and agentic engineering. It can feel slow, but can actually be incredibly efficient long term for both the codebase and the developer.

## Learn mode:

To learn, you have to get the reps in – no outsourcing. If you get ideation or execution assistance from coding agents while learning, you’re cheating yourself. It’s obviously fine to use AI to explain concepts to you, but an agent working on your codebase will take away from your learning. Learning should involve hand-written code. It is tempting to consider that agents are part of the real world now, and you must get accustomed to working with them, but a deep understanding of coding and problem-solving should start without agents. If you build a bunch of flashy things without actually learning how they work – you’ve gained no value as a developer.

# Closing thoughts

As mentioned earlier, this post is written in the context of developers, but the framework and advice apply more generally – for anyone partnering with AI agents and assistants to get work done. I urge all developers, CS students, and other AI enthusiasts to reflect on their objectives at a given time on any project, understand what mode is appropriate and choose the approach to partnering with agents that is most aligned. Laziness is easier than ever, but achieving your intended outcomes will always require a conscious approach.
