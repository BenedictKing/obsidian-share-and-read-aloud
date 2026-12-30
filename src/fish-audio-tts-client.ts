import { requestUrl } from "obsidian";
import { buildFishAudioTtsEndpoint } from "./constants";
import type { MimoTtsSettings } from "./settings";
import {
  TtsRequestScheduler,
  type TtsClient,
  type TtsRequestOptions,
  type TtsSynthesisResult,
} from "./tts-client";

/**
 * Fish Audio TTS API client.
 * The free S3 Pro route returns the synthesized audio body directly.
 */
export class FishAudioTtsClient implements TtsClient {
  private settings: MimoTtsSettings;
  private readonly scheduler = new TtsRequestScheduler();

  constructor(settings: MimoTtsSettings) {
    this.settings = settings;
  }

  updateSettings(settings: MimoTtsSettings): void {
    this.settings = settings;
  }

  setVoiceCloneAudio(): void {
    // Fish Audio selects a voice by reference_id; no local clone payload is needed.
  }

  clearVoiceCloneAudio(): void {
    // Kept for the shared TtsClient interface used by the MiMo voice-clone flow.
  }

  async synthesize(options: TtsRequestOptions): Promise<TtsSynthesisResult> {
    const apiKey = this.settings.fishApiKey.trim();
    if (!apiKey) {
      throw new Error("Fish Audio API key is not configured. Please set it in plugin settings.");
    }

    if (!options.text.trim()) {
      throw new Error("Cannot synthesize empty text.");
    }

    const format = options.format === "mp3" ? "mp3" : "wav";
    const model = this.settings.fishModel;
    const body: Record<string, string> = {
      text: options.text,
      format,
    };

    const voiceId = this.settings.fishVoiceId.trim();
    if (voiceId) {
      body.reference_id = voiceId;
    }

    const endpoint = buildFishAudioTtsEndpoint(this.settings.fishApiBase);
    return this.scheduler.run(async () => {
      const response = await requestUrl({
        url: endpoint,
        method: "POST",
        contentType: "application/json",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          model,
        },
        body: JSON.stringify(body),
        throw: false,
      });

      if (response.status < 200 || response.status >= 300) {
        const errorText = response.text || "Unknown error";
        throw new Error(`Fish Audio TTS API error (${response.status}): ${errorText}`);
      }

      const audioData = response.arrayBuffer;
      if (!audioData || audioData.byteLength === 0) {
        throw new TypeError("No audio data in Fish Audio TTS response.");
      }

      return { audioData, format };
    }, options.signal);
  }
}
