type PCM = Pick<AudioBuffer, "numberOfChannels" | "length" | "getChannelData">;
export function joinClips(clips: PCM[], result: PCM) {
  let offset = 0;
  for (const audio of clips) {
    for (let i = 0; i < result.numberOfChannels; i++)
      result
        .getChannelData(i)
        .set(
          audio.getChannelData(Math.min(i, audio.numberOfChannels - 1)),
          offset,
        );
    offset += audio.length;
  }
}
