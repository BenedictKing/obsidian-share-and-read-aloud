import type { MimoTtsSettings } from "./settings";
import { FishAudioTtsClient } from "./fish-audio-tts-client";
import { MimoTtsClient, type TtsClient, type TtsRequestOptions, type TtsSynthesisResult } from "./tts-client";

/** Routes synthesis to the provider selected in plugin settings. */
export class ProviderTtsClient implements TtsClient {
  private settings: MimoTtsSettings;
  private readonly mimoClient: MimoTtsClient;
  private readonly fishClient: FishAudioTtsClient;

  constructor(settings: MimoTtsSettings) {
    this.settings = settings;
    this.mimoClient = new MimoTtsClient(settings);
    this.fishClient = new FishAudioTtsClient(settings);
  }

  updateSettings(settings: MimoTtsSettings): void {
    this.settings = settings;
    this.mimoClient.updateSettings(settings);
    this.fishClient.updateSettings(settings);
  }

  synthesize(options: TtsRequestOptions): Promise<TtsSynthesisResult> {
    return this.activeClient().synthesize(options);
  }

  setVoiceCloneAudio(audioBytes: ArrayBuffer, mimeType: string): void {
    this.mimoClient.setVoiceCloneAudio(audioBytes, mimeType);
  }

  clearVoiceCloneAudio(): void {
    this.mimoClient.clearVoiceCloneAudio();
  }

  private activeClient(): TtsClient {
    return this.settings.provider === "fish" ? this.fishClient : this.mimoClient;
  }
}
