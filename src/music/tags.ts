export const CHORD_TAGS: Record<string, string[]> = {
  Major: ['明るい', '安定感', 'シンプル'],
  Minor: ['落ち着いた', '哀愁', '内省的'],
  Minor7: ['柔らかい', 'おしゃれ', '余韻'],
  Major7: ['透明感', '洗練', '浮遊感'],
  Dominant7: ['ブルージー', '緊張感', '解決感'],
  Add9: ['開放的', '澄んだ', '余韻'],
  Dominant9: ['豊かな', 'ブルージー', '緊張感'],
  Diminished: ['不安定', '緊張感'],
  Diminished7: ['不安定', 'ドラマチック'],
  HalfDiminished7: ['曖昧', '緊張感'],
  Augmented: ['浮遊感', '不思議'],
  Suspended2: ['開放的', '澄んだ'],
  Suspended4: ['広がり', '解決感'],
  Major6: ['軽やか', '穏やか'],
  Minor6: ['切なさ', 'やわらかさ'],
  MinorMajor7: ['緊張感', '独特な余韻'],
  Power: ['力強い', 'シンプル'],
}

export function getTags(type: string | undefined): string[] {
  return type ? CHORD_TAGS[type] ?? [] : []
}
