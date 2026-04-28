const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const domainThemes = {
  Art: ['immersive storytelling', 'generative visuals', 'performance design', 'creative collaboration'],
  Tech: ['developer workflows', 'autonomous tooling', 'systems intelligence', 'human-AI interfaces'],
  'Social Good': ['community resilience', 'resource access', 'trust networks', 'local coordination'],
  Education: ['adaptive learning', 'project-based tutoring', 'skill mapping', 'peer collaboration'],
  Business: ['decision support', 'market sensing', 'workflow orchestration', 'customer insight'],
  'Wild Card': ['speculative rituals', 'unexpected sensors', 'playful experiments', 'future subcultures'],
};

const uniquenessThemes = {
  'Slightly Unusual': ['practical twist', 'fresh workflow', 'low-friction prototype'],
  'Pretty Bold': ['category-bending mechanic', 'surprising interaction loop', 'inventive product behavior'],
  'Totally Out There': ['experimental worldbuilding', 'strange emergent system', 'high-concept AI ritual'],
};

function pick(list, index) {
  return list[index % list.length];
}

function slugToTitle(text) {
  return text
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function makeProjectName(domain, uniqueness, index) {
  const names = {
    Art: ['Muse Mesh', 'Palette Pulse', 'Story Bloom'],
    Tech: ['Stack Orbit', 'Signal Forge', 'Kernel Echo'],
    'Social Good': ['Civic Lantern', 'Neighbor Pulse', 'Commons Thread'],
    Education: ['Lesson Loom', 'Scholar Spark', 'Studio Mentor'],
    Business: ['Venture Weave', 'Brief Beacon', 'Market Current'],
    'Wild Card': ['Dream Circuit', 'Myth Engine', 'Oddity Atlas'],
  };

  const suffixes = {
    'Slightly Unusual': ['Lab', 'Flow', 'Studio'],
    'Pretty Bold': ['Shift', 'Engine', 'Mixer'],
    'Totally Out There': ['Ritual', 'Portal', 'Machine'],
  };

  return `${pick(names[domain] || names.Tech, index)} ${pick(suffixes[uniqueness] || suffixes['Pretty Bold'], index)}`;
}

function buildFallbackIdeas(domain, uniqueness) {
  const themes = domainThemes[domain] || domainThemes.Tech;
  const energy = uniquenessThemes[uniqueness] || uniquenessThemes['Pretty Bold'];

  return Array.from({ length: 3 }, (_, index) => {
    const theme = pick(themes, index);
    const mode = pick(energy, index);
    const workflow = slugToTitle(
      `${theme}-${mode}`.replace(/\s+/g, '-').replace(/[^a-zA-Z-]/g, '').toLowerCase(),
    );

    return {
      name: makeProjectName(domain, uniqueness, index),
      tagline: `An AI-native ${domain.toLowerCase()} concept built around ${theme}.`,
      what: `This product uses AI to continuously model ${theme} and turn it into a live system users can shape instead of a static app. The core experience revolves around a ${mode} that adapts every session, learns from usage, and proposes new directions that feel specific to each user or team.`,
      why: `It feels more original than a generic chatbot because the AI is the operating logic of the product, not just the interface layer. ${workflow} gives the concept a distinct mechanic that can be prototyped and tested quickly.`,
      start: `Prototype the core loop in a small web app: define the input signal, the AI transformation step, and the output users can react to in the ${domain.toLowerCase()} workflow.`,
    };
  });
}

function buildFallbackBlend(ideaA, ideaB) {
  return {
    name: `${ideaA.name.split(' ')[0]} x ${ideaB.name.split(' ')[0]}`,
    tagline: `A hybrid concept that merges "${ideaA.name}" with "${ideaB.name}" into one AI-driven system.`,
    what: `This blended project combines the strongest interaction from the first idea with the most compelling AI behavior from the second. Instead of running as two separate concepts, the AI coordinates both loops inside one product and turns outputs from one side into creative fuel for the other.`,
    why: `The blend is powerful because it creates compounding behavior: one idea generates signal while the other transforms or activates it. That makes the final concept feel more like an AI system with momentum than a single-purpose feature.`,
    start: 'Map the shared user journey between the two ideas, then prototype the one handoff where AI output from one concept directly powers the next action.',
  };
}

function extractText(message) {
  return message.content
    .map((block) => (typeof block.text === 'string' ? block.text : ''))
    .join('')
    .trim();
}

function parseJsonResponse(text) {
  const cleaned = text.replace(/```json|```/gi, '').trim();
  const start = cleaned.search(/[\[{]/);
  const end = Math.max(cleaned.lastIndexOf(']'), cleaned.lastIndexOf('}'));

  if (start === -1 || end === -1) {
    throw new Error('AI returned an invalid JSON response.');
  }

  return JSON.parse(cleaned.slice(start, end + 1));
}

async function createStructuredMessage({ prompt, maxTokens }) {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY_NOT_CONFIGURED');
  }

  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: maxTokens,
    temperature: 0.9,
    messages: [{ role: 'user', content: prompt }],
  });

  return parseJsonResponse(extractText(message));
}

module.exports = {
  buildFallbackBlend,
  buildFallbackIdeas,
  createStructuredMessage,
};

