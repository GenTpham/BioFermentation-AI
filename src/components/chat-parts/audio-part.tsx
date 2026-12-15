"use client"

import { useRef, useState } from "react"

import {
  AudioPlayer,
  AudioPlayerControlBar,
  AudioPlayerDurationDisplay,
  AudioPlayerElement,
  AudioPlayerMuteButton,
  AudioPlayerPlayButton,
  AudioPlayerSeekBackwardButton,
  AudioPlayerSeekForwardButton,
  AudioPlayerTimeDisplay,
  AudioPlayerTimeRange,
  AudioPlayerVolumeRange,
} from "@/components/ai-elements/audio-player"
import { Transcription, TranscriptionSegment } from "@/components/ai-elements/transcription"
import type { ChatDataParts } from "@/lib/chat-types"

export function AudioPart({ data }: { data: ChatDataParts["audio"] }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [time, setTime] = useState(0)
  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-card p-3">
      <AudioPlayer>
        <AudioPlayerElement ref={audio} src={data.src} onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)} />
        <AudioPlayerControlBar>
          <AudioPlayerPlayButton />
          <AudioPlayerSeekBackwardButton seekOffset={1} />
          <AudioPlayerSeekForwardButton seekOffset={1} />
          <AudioPlayerTimeDisplay />
          <AudioPlayerTimeRange />
          <AudioPlayerDurationDisplay />
          <AudioPlayerMuteButton />
          <AudioPlayerVolumeRange />
        </AudioPlayerControlBar>
      </AudioPlayer>
      <Transcription
        currentTime={time}
        segments={data.segments}
        onSeek={(t) => {
          if (audio.current) audio.current.currentTime = t
        }}
      >
        {(segment, index) => <TranscriptionSegment index={index} key={segment.startSecond} segment={segment} />}
      </Transcription>
    </div>
  )
}
