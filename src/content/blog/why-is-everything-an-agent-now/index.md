---
title: "Why is everything an agent now?"
subtitle: "How semantic diffusion has again ruined the perception of an important technology"
date: "2026-05-13"
substack: "https://brandonmarkuswooding.substack.com/p/why-is-everything-an-agent-now"
tags: ["agents", "agentic ai"]
---

# The year of AI agents

2025 was supposed to be the ‘year of AI agents’. Since then, there has been an explosion of the terms ‘AI agent’ and ‘agentic AI’. They have been repeatedly plastered across product releases and viral content. In 2026, everyone is talking about agents – but not everyone is describing the same thing when they use the term.

![](./image-1.png "Top companies herald the introduction of AI Agents (2025/2026)")

The problem with tech buzzwords is that as a term gains popularity, it loses meaning. This process of ‘semantic diffusion’ has been around for a while and was initially described by Martin Fowler (Prominent Software Engineer and Agile Manifesto Signatory) in his 2006 [blog post](https://martinfowler.com/bliki/SemanticDiffusion.html). As the wider community adopts a term, each individual bends it to their own interpretation, and the term drifts from its original definition.

We’ve seen this process occurring with ‘agents’, and I find it particularly sad. The transformative potential of agentic systems is being undermined by the barrage of media advertising every product using an LLM as an ‘agent’, leading to greater scepticism of the technology.

Looking at how the definition of AI agents has evolved, we can track the diffusion and understand the precise language and frameworks that can be used to accurately describe systems going forward – beyond hype, focusing on actual capabilities. If we do this, we’ll see that despite the barrage of activity in the agentic space, we are still relatively early. Many of the recent agentic offerings do not possess the advanced capabilities that justify the wider excitement in agentic technology’s potential.

# Agents: a modern history

The concept of an AI agent has actually been around for a long time (more on that later), but when we refer to an AI agent in 2026, we are primarily talking about LLM-powered software systems.

LLM-powered software was made generally available in 2022 (with ChatGPT). As the underlying models became more capable, their capacity to produce text-based language naturally progressed into a capacity to produce code (a text-based language). LLM code generation unlocked another level of capability: LLM produces code > code does something. The improvement of this code-generation capacity essentially unlocked the ability for LLMs to write functions (or tool calls) that let them take actions in the digital space. At the same time, we saw advances in the ability of LLMs to reason – to form multi-step plans with logical cohesion. These were the primitives for agentic AI.

The term ‘agentic AI’ or ‘AI agent’ first surged in 2024. Some sources credit Andrew Ng (a prominent Computer Scientist and Educator) with having popularised the term, but there was no clear coining. By mid to late 2024, the term had spread, and a widely agreed-upon definition had been formed.

Agentic AI systems are software systems that plan and take autonomous actions (using tools) towards a goal.

An ‘agent’ then is an actor in an agentic system - typically referring to an LLM with a particular role (system prompt), and potentially a selection of tools available to it. An Agentic system may include one agent or many working together. The management of agent collaboration is referred to as ‘orchestration’.

The first fundamental problem with agentic AI is that the definition is not concrete or widely agreed upon. Most sources acknowledge the core system components of the above definition: goal-oriented, planning/reasoning and tool use. There are additional components, including memory and multi-step actions that might also be included. Even so, the definition is broad enough that it could encompass a range of systems of varying purposes, architectures, and complexities.

The second fundamental problem with agentic AI is that agents, and AI agents, already existed.

# Where the confusion started (maybe)

Part of the diffusion, or confusion, of the term ‘agent’ comes from the fact that there were preexisting definitions for the word, both in the field of AI and for organisations.

‘Artificial Intelligence’ as a term and field of study has existed for a long time, and even pre-dates the term ‘Computer Science’. Many in the public synonimise AI with Generative AI, but this does the field a great disservice (I’ve spoken about it at length in another post). Regardless, given the age of the field of AI, it should not be surprising that the chic term ‘agent’ was already taken.

## The original AI Agents

The term ‘agent’ has actually been used in the field of Artificial Intelligence dating back to the 1980s. At that time, it was primarily used in ‘Reinforcement Learning’ (RL) - a branch of AI that focuses on autonomous learning, particularly relevant to robotics and simulations (video games). In RL, an ‘agent’ referred to an entity being programmed to act autonomously within a particular environment (e.g. physical robots and digital characters). RL agents are given an ‘objective function’ and are rewarded for actions they take within the environment that get them closer to their objective.

Succinctly, an RL agent is a programmed entity taking objective-maximising actions autonomously within an environment.

With an investigative lens, you can see clear parallels between the definition of these RL agents and modern LLM-powered agents: they have a goal and take actions (often multi-step) towards that. The key difference is that LLM-powered AI agents are capable of more human-like reasoning/ planning, while RL agents use a specific objective function to guide their actions.

Both kinds of agents are useful within their respective fields, but should not be directly compared. I have seen companies that have been in AI for many years advertise the number of agents on their platform – combining the number of LLM-powered agents and RL-defined agents to inflate their numbers, and make it seem as though they have advanced agentic AI capabilities. But more ‘agents’ ≠ more sophisticated agentic capabilities. When we see people bragging about the number of agents they have, we need to really understand what these ‘agents’ are and what they’re doing.

## Agents in the world

The term ‘agent’ is also already broadly used in the world to mean ‘an individual who acts on behalf of another, typically an authority’ - think FBI agents, real estate agents and customer service agents. This definition is what the majority of people understand an ‘agent’ to be, but it is quite different from what we described agentic AI to be - critically missing the component of reasoning/planning, and the goal-oriented process. There is, however, some overlap in that it includes the component of taking actions with some level of autonomy. It was therefore not entirely unforeseen that many people, not delving deeply into the technicalities of the already ill-defined subject of agentic AI, would base their understanding on this natural and more common definition.

This, I propose, was the major misunderstanding in modern AI agents. An ‘agent’ essentially became LLM + function; any interface where an LLM (or other generative model) is used to do something on your behalf. With this as a broad definition, we saw companies and commentators label almost any new AI-powered system as an agent just to gain relevance in the space. The problem is that ‘an agent’ does not necessarily deliver on the full transformative potential that inspired the wider interest in agentic AI; the ability to drive automation of complex and dynamic workflows.

# How we should talk about agents and agentic systems

The terminology of ‘an agent’ evidently does not communicate much about the capacity of the system or its architecture. While most of the ‘agents’ we see today have only elementary agentic functionality, companies knowingly use the term to generate excitement around their software. Most consumers, and many technology enthusiasts, are happy to go along with this, as agentic applications are exciting; people kinda like agents – they mimic human intelligence.

I don’t think we’re going to see less agents any time soon, but I do think we need to be more measured in our excitement and not be swept away by every new announcement. With a more precise understanding of the spectrum of agentic abilities, we can better scrutinise AI-powered systems and react appropriately.

## Not all agents are created equal: the capability spectrum

The problem of agentic systems displaying vastly different levels of capability was recognised early on. In 2025, Gartner published the diagram below, using autonomy as a proxy for capability. I don’t agree that this is a perfect representation, but it is a credible source acknowledging that lots of things that are called agents and agentic vary in actual capability. In the article, they highlight the fact that many organisations are rushing to add agentic features based on hype, without validating use cases or understanding complexity.

![](./image-2.png "Gartner AI Agent Assessment Framework (2025)")

I have drawn my own matrix using features I believe are meaningful in discriminating the capabilities of agentic systems: multi-step planning/action, and tool capability/scope.

-   Multi-step planning/action helps to estimate the complexity of tasks that a system is capable of performing. A system that produces an output in one step is not as complex as one that is able to plan and act over multiple steps.
    
-   Tool capability/scope helps us to estimate the variety of actions that a system is capable of taking, and therefore the variety of tasks that the system can handle.
    

![](./image-3.jpg "Tool Use vs Generation Steps - an alternative framework for measuring agentic capability")

As you move toward the upper right of the graph, systems become highly agentic – capable of complex multi-step tasks that require a variety of actions/expertise. I’ve drawn on the diagram where I think many of the popular agentic use cases we see today might sit on this framework (described in more detail in another blog post). The important takeaway is that, in my view, most of today’s agents aren’t really highly agentic, and our most highly agentic use case is only just breaking into the realm of the possible (more on that in that other blog post).

I recognise that the level of autonomy of the system, as outlined by the Gartner graph, is a potentially meaningful measure that my matrix does not capture. Note that the number of individual agents in the system has been deliberately excluded. This can be a misleading figure, and I believe that the relevant information this intends to communicate is better encoded in the current axes.

## Numbers do lie

The total number of agents in a given workflow is not a good measure of agentic capability. It is a measure that I have seen some companies quote, but in my view, it carries little meaning. It is like saying the number of people in an organisation determines how good it is, but not describing what those people do – likening the CEO to the receptionist. Both may have valid roles to play in the system, but they differ significantly in their functions and contributions. Be wary of any organisation that boasts about how many agents it has in a workflow or on its platform. The value of an agentic system is not in the number of agents, but in the complexity of tasks that they can complete and the quality of the system’s performance.

We’ve also seen the opposite happen, where what people refer to as ‘an agent’ is internally an agentic system orchestrating multiple LLM-based sub-components with varied roles and tools (sub-agents), working together to achieve a task. Though the system has a single point of interface for the human, the inner workings are diverse. This is not really ‘an agent’, but a multi-agent system, or more simply, an agentic system.

I’ve noticed this with Claude Code - where people tend to refer to one terminal instance of Claude Code as ‘an agent’. It’s very understandable, as one instance essentially acts as one semi-autonomous worker with one point of interface, but technically, a Claude Code instance is, in and of itself, a multi-agent system. We got confirmation of this when the source code was leaked (I’ve written about that in another post). There are multiple, separate LLM calls with different system prompts and purposes, each calling on different tools, orchestrated together to form a cohesive, multi-step approach and output. Because we don’t see these individual ‘agents’ that are working in the background, some call the whole system ‘an agent’, but I argue that this is technically incorrect.

Anthropic seems to agree with me, as on their site, they officially describe Claude Code as “an agentic coding tool” or “a AI-powered coding assistant”. Gold star. They avoid the vague ‘agent’ buzzword and qualify that the system has agentic capabilities (which it really does). This is obviously a technicality, and I don’t think anyone is going to stop calling each instance an agent, but it is important to recognise how the word is being used now, and that it does not accurately capture the complexity of the system.

# Ending the debate

We can pretty much accept now that ‘an agent’ is an AI-powered assistant, often with a particular role, persona or function, that can do something on your behalf. The term ‘agent’ can also be used to refer to an individual component within an agentic system, and maintains its prior definitions in Reinforcement Learning.

For companies, having an ‘agent’ gained popularity because of the proximity of the term to agentic AI, a technology pattern that is likely to unlock new levels of productivity through automation in the years to come. It is something to be excited about, but it’s not fully mature. Announcements carrying the term agent should be carefully scrutinised.

Being able to distinguish the now diffused definition of ‘an agent’ from a more robust understanding of ‘an agentic system’ is necessary to cut through the hype and understand the capabilities and limitations of the AI-powered software systems being marketed. This understanding is also crucially important for those building in this space, and will help us to identify when we arrive at a genuine point of breakthrough.

In 2026, LLMs are not capable of one-shotting complex workflows requiring multi-functional skills. The single-agent (LLM + function) architecture has inherent limitations in its capabilities. Meaningful and transformational use cases require the thoughtful architecture of agentic systems with multiple agents – each with individual roles, responsibilities, and abilities – orchestrated to work together seamlessly to achieve a goal with multistep reasoning and actions using varied tools.

The future is agentic, and as we better understand how to describe and design these systems, we can actively build more capable products.
