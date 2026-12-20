export type ChordPlayback = { stop: () => void }

export async function playChord(midis: number[], onEnded: () => void, durationMs = 500): Promise<ChordPlayback> {
  const AudioContextConstructor = window.AudioContext
  const context = new AudioContextConstructor()
  await context.resume()
  const startAt = context.currentTime
  const duration = Math.max(0.12, durationMs / 1000)
  const releaseAt = startAt + duration
  const endAt = releaseAt + 0.04
  const master = context.createGain()
  master.gain.setValueAtTime(0.0001, startAt)
  master.gain.exponentialRampToValueAtTime(0.16, startAt + Math.min(0.025, duration / 4))
  master.gain.setValueAtTime(0.16, releaseAt)
  master.gain.exponentialRampToValueAtTime(0.0001, endAt)
  master.connect(context.destination)

  const oscillators = midis.map((midi) => {
    const oscillator = context.createOscillator()
    const voiceGain = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12)
    voiceGain.gain.value = 1 / Math.max(1, midis.length)
    oscillator.connect(voiceGain).connect(master)
    oscillator.start(startAt)
    oscillator.stop(endAt + 0.02)
    return oscillator
  })

  let finished = false
  const finish = () => {
    if (finished) return
    finished = true
    void context.close()
    onEnded()
  }
  oscillators[0]?.addEventListener('ended', finish, { once: true })
  return {
    stop: () => {
      if (finished) return
      finished = true
      const now = context.currentTime
      master.gain.cancelScheduledValues(now)
      master.gain.setTargetAtTime(0.0001, now, 0.025)
      window.setTimeout(() => {
        oscillators.forEach((oscillator) => { try { oscillator.stop() } catch { /* already stopped */ } })
        void context.close()
        onEnded()
      }, 90)
    },
  }
}
