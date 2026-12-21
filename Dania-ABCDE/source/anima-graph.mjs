import fs from 'node:fs'
import { randomInt } from 'node:crypto'

const read = file => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
const config = read(new URL('./预设.json', import.meta.url))
const template = read(new URL('./E.graph.json', import.meta.url))

function addTerms(text, terms, { append = false } = {}) {
  const existing = new Set(text.split(/[,，\n]/).map(term => term.trim().toLowerCase()))
  const missing = []
  for (const term of terms) {
    const key = term.trim().toLowerCase()
    if (key && !existing.has(key)) {
      existing.add(key)
      missing.push(term.trim())
    }
  }
  if (!missing.length) return text
  const additions = missing.join(', ')
  return (append ? [text, additions] : [additions, text]).filter(Boolean).join(', ')
}

function keepOutputBranch(graph, outputId) {
  const reachable = new Set()
  function visit(id) {
    if (reachable.has(id)) return
    reachable.add(id)
    for (const input of Object.values(graph[id].inputs)) {
      if (Array.isArray(input) && input.length === 2 && typeof input[0] === 'string' && Object.hasOwn(graph, input[0])) visit(input[0])
    }
  }
  visit(outputId)
  for (const id of Object.keys(graph)) {
    if (!reachable.has(id)) delete graph[id]
  }
}

function presetForScene(input) {
  const prompt = [input.scene, input.positive].find(value => typeof value === 'string' && value.trim()) ?? ''
  const positive = prompt.split(/(?:负面提示词|负向提示词|negative prompt)\s*[:：]/iu, 1)[0]
  const tags = positive.toLowerCase().split(/[,，、;；。\n]/).map(tag => tag.trim())
  const fullBody = /^(?:full[ -]body(?: (?:shot|portrait|view|composition))?(?:(?:\s*[/–—-]\s*|\s+)(?:from\s+)?head[ -]to[ -]toe)?|full[ -]length(?: (?:shot|portrait|view))?(?: (?:from )?head[ -]to[ -]toe)?|head[ -]to[ -]toe|full figure (?:in|inside) the frame|(?:正面)?全身(?:照|像|图|构图|镜头|站姿)?(?:从头到脚(?:完整入画)?)?)$/
  const cropped = /^(?:(?:(?:crop(?:ped)? (?:to|at)|framed? (?:as|to)|framing (?:as|to))\s+(?:the\s+)?upper[ -]body)\b|upper[ -]body(?:$|\s+(?:shot|portrait|crop|framing|view|composition)\b)|(?:close[ -]up|headshot|cowboy shot|waist[ -]up|(?:脸部|面部)?特写|(?:裁到|只拍|只画)?半身(?:照|像|构图|镜头)?|裁到上半身)(?:$|\s|[：:]))/
  const excludeFull = /(?:\b(?:no|not|avoid|without)\s+(?:a\s+)?full[ -]body\b|(?:不要|不画|不拍|无需|避免)全身)/
  if (config.fullBodyPreset && tags.some(tag => fullBody.test(tag)) &&
      !tags.some(tag => cropped.test(tag) || excludeFull.test(tag))) return config.fullBodyPreset
  return config.defaultPreset
}

export function buildAnimaGraph(input) {
  const graph = structuredClone(template)
  const requestedAge = input.ageSlider
  const stage = input.stage ?? 'full'
  if (!['full', 'preview'].includes(stage)) throw new Error('stage must be full or preview')
  const name = input.preset ?? (requestedAge === undefined ? presetForScene(input) : 'E')
  if (requestedAge !== undefined && name !== 'E') throw new Error('ageSlider requires the E preset')
  if (!Object.hasOwn(config.presets, name)) throw new Error('Choose a configured preset explicitly: '+Object.keys(config.presets).join(', '))
  const preset = config.presets[name]
  const ageSlider = requestedAge === undefined && name === 'E' ? (preset.ageSlider ?? undefined) : requestedAge
  if (ageSlider !== undefined && ![0, 0.25, 0.5].includes(ageSlider)) throw new Error('ageSlider must be 0, 0.25, or 0.5')
  const hasScene = typeof input.scene === 'string' && input.scene.trim().length > 0
  const hasPositive = typeof input.positive === 'string' && input.positive.trim().length > 0
  if (hasScene === hasPositive) throw new Error('Supply either scene or positive')
  if (input.negative !== undefined && typeof input.negative !== 'string') throw new Error('negative must be a string')
  const seed = input.seed === undefined ? randomInt(2 ** 32) : input.seed
  if (!Number.isSafeInteger(seed) || seed < 0) throw new Error('seed must be a nonnegative safe integer')
  const prefix = input.outputPrefix
  if (typeof prefix !== 'string' || !prefix || prefix.split('/').some(part => !part || part === '.' || part === '..' || /[<>:"\\|?*\x00-\x1f]/.test(part))) {
    throw new Error('outputPrefix must be a relative ComfyUI output name')
  }
  for (const [id, pair] of Object.entries(preset.loraStrengths)) {
    const node = graph[id]
    if (node?.class_type !== 'LoraLoader' || !Array.isArray(pair) || pair.length !== 2 || !pair.every(Number.isFinite)) throw new Error('Invalid LoRA override: '+id)
    ;[node.inputs.strength_model, node.inputs.strength_clip] = pair
  }
  const positive = addTerms(hasScene ? input.scene : input.positive, [...config.roleTerms, ...preset.positiveTerms])
  graph['6'].inputs.text = positive
  graph['7'].inputs.text = addTerms(input.negative ?? config.negative, preset.negativeTerms, { append: true })
  graph['3'].inputs.noise_seed = seed
  graph['22'].inputs.seed = seed
  graph['17'].inputs.filename_prefix = prefix
  if (ageSlider !== undefined) {
    graph['203'] = {
      class_type: 'LoraLoaderModelOnly',
      inputs: {
        model: ['51', 0],
        lora_name: 'anima\\age_sliderv2-step00000200.safetensors',
        strength_model: ageSlider
      }
    }
    graph['52'].inputs.model = ['203', 0]
  }
  if (stage === 'preview') {
    graph['17'].inputs.images = ['8', 0]
    keepOutputBranch(graph, '17')
  }
  return { graph, preset: name, seed, ageSlider, stage }
}

// Use the same scene defaults as the standalone CLI.
export function daniaAnimaRoute(scene) {
  return { engine: 'anima', preset: presetForScene({ scene }) }
}

export function chooseDaniaAnima({ sceneMode, autoRef, args }) {
  return sceneMode === 'scene' && Boolean(autoRef) &&
    args?.mode === 'scene' && args?.noRef !== true && args?.ref == null &&
    args?.refs == null && args?.identity == null && args?.aspect == null &&
    args?.resolution == null && args?.adultArtBaseline !== true
}

export function buildDaniaAnima({ prompt, ref, aspect, seed, profile }) {
  if (ref || aspect || (profile && profile !== 'default')) throw new Error('invalid Anima scene inputs')
  const built = buildAnimaGraph({
    preset: daniaAnimaRoute(prompt).preset,
    scene: prompt,
    seed: seed ?? undefined,
    outputPrefix: '__dania_stage/anima-' + globalThis.crypto.randomUUID(),
  })
  return { wf: built.graph, mode: 'anima', canvas: '1280×1920', seed: built.seed, profile: 'default', engine: 'anima', preset: built.preset }
}
