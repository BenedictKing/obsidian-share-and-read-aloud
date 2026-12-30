import { App, PluginSettingTab, Setting } from "obsidian";
import type ShareCleanTextPlugin from "./main";
import {
  FISH_AUDIO_API_BASE,
  FISH_AUDIO_MODELS,
  MIMO_API_BASE,
  MIMO_MODELS,
  PRESET_VOICES,
  PLAYBACK_SPEEDS,
  DEFAULT_MAX_SEGMENT_CHARS,
  DEFAULT_PREFETCH_COUNT,
  MAX_PREFETCH_COUNT,
  MIN_TTS_REQUEST_INTERVAL_MS,
  DEFAULT_CACHE_EXPIRY_DAYS,
  STYLE_TAG_EXAMPLES,
  type FishAudioModel,
  type MimoModel,
  type PlaybackSpeed,
  type TtsProvider,
} from "./constants";

export interface MimoTtsSettings {
  provider: TtsProvider;
  apiKey: string;
  apiBase: string;
  fishApiKey: string;
  fishApiBase: string;
  fishModel: FishAudioModel;
  fishVoiceId: string;
  model: MimoModel;
  presetVoice: string;
  voiceDesignPrompt: string;
  voiceCloneAudioPath: string;
  voiceCloneAudioHash: string;
  styleInstruction: string;
  playbackSpeed: PlaybackSpeed;
  cacheEnabled: boolean;
  cacheExpiryDays: number;
  showPlayerBar: boolean;
  showNotice: boolean;
  maxSegmentChars: number;
  prefetchCount: number;
}

export const DEFAULT_SETTINGS: MimoTtsSettings = {
  provider: "mimo",
  apiKey: "",
  apiBase: MIMO_API_BASE,
  fishApiKey: "",
  fishApiBase: FISH_AUDIO_API_BASE,
  fishModel: "s3-pro-free",
  fishVoiceId: "",
  model: "mimo-v2.5-tts",
  presetVoice: "冰糖",
  voiceDesignPrompt: "",
  voiceCloneAudioPath: "",
  voiceCloneAudioHash: "",
  styleInstruction: "",
  playbackSpeed: 1.0,
  cacheEnabled: true,
  cacheExpiryDays: DEFAULT_CACHE_EXPIRY_DAYS,
  showPlayerBar: true,
  showNotice: true,
  maxSegmentChars: DEFAULT_MAX_SEGMENT_CHARS,
  prefetchCount: DEFAULT_PREFETCH_COUNT,
};

export class MimoTtsSettingTab extends PluginSettingTab {
  private plugin: ShareCleanTextPlugin;

  constructor(app: App, plugin: ShareCleanTextPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    this.renderProviderSection(containerEl);
    this.renderApiSection(containerEl);
    this.renderVoiceSection(containerEl);
    this.renderPlaybackSection(containerEl);
    this.renderCacheSection(containerEl);
    this.renderUiSection(containerEl);
  }

  private renderProviderSection(container: HTMLElement): void {
    new Setting(container).setName("Tts provider").setHeading();

    new Setting(container)
      .setName("Provider")
      .setDesc("Choose which cloud tts service is used for new synthesis requests")
      .addDropdown((dropdown) => {
        dropdown.addOption("mimo", "Mimo");
        dropdown.addOption("fish", "Fish audio");
        dropdown.setValue(this.plugin.settings.provider);
        dropdown.onChange(async (value) => {
          this.plugin.settings.provider = value as TtsProvider;
          await this.plugin.saveSettings();
          this.display();
        });
      });
  }

  private renderApiSection(container: HTMLElement): void {
    if (this.plugin.settings.provider === "fish") {
      this.renderFishApiSection(container);
      return;
    }

    new Setting(container).setName("Mimo tts API").setHeading();

    new Setting(container)
      .setName("API key")
      .setDesc("Your MiMo API key from platform.xiaomimimo.com")
      .addText((text) => {
        text
          .setPlaceholder("Enter API key")
          .setValue(this.plugin.settings.apiKey)
          .onChange(async (value) => {
            this.plugin.settings.apiKey = value.trim();
            await this.plugin.saveSettings();
          });
        text.inputEl.type = "password";
        text.inputEl.addClass("share-read-aloud-input-320");
      });

    new Setting(container)
      .setName("API base URL")
      .setDesc("Base URL ending at /v1. The plugin appends /chat/completions automatically. Token-plan keys usually use HTTPS://token-plan-sgp.xiaomimimo.com/v1")
      .addText((text) => {
        text
          .setPlaceholder(MIMO_API_BASE)
          .setValue(this.plugin.settings.apiBase)
          .onChange(async (value) => {
            this.plugin.settings.apiBase = value.trim();
            await this.plugin.saveSettings();
          });
        text.inputEl.addClass("share-read-aloud-input-420");
      });

    new Setting(container)
      .setName("Model")
      .setDesc("Tts model to use")
      .addDropdown((dropdown) => {
        for (const m of MIMO_MODELS) {
          dropdown.addOption(m.id, m.name);
        }
        dropdown.setValue(this.plugin.settings.model);
        dropdown.onChange(async (value) => {
          this.plugin.settings.model = value as MimoModel;
          await this.plugin.saveSettings();
          this.display(); // re-render to show/hide voice options
        });
      });
  }

  private renderFishApiSection(container: HTMLElement): void {
    new Setting(container).setName("Fish audio tts API").setHeading();

    new Setting(container)
      .setName("API key")
      .setDesc("Your fish audio API key. The S3-pro-free model is free under fair-use limits.")
      .addText((text) => {
        text
          .setPlaceholder("Enter fish audio API key")
          .setValue(this.plugin.settings.fishApiKey)
          .onChange(async (value) => {
            this.plugin.settings.fishApiKey = value.trim();
            await this.plugin.saveSettings();
          });
        text.inputEl.type = "password";
        text.inputEl.addClass("share-read-aloud-input-320");
      });

    new Setting(container)
      .setName("API base URL")
      .setDesc("Fish audio tts endpoint base. The plugin appends /tts automatically.")
      .addText((text) => {
        text
          .setPlaceholder(FISH_AUDIO_API_BASE)
          .setValue(this.plugin.settings.fishApiBase)
          .onChange(async (value) => {
            this.plugin.settings.fishApiBase = value.trim();
            await this.plugin.saveSettings();
          });
        text.inputEl.addClass("share-read-aloud-input-420");
      });

    new Setting(container)
      .setName("Model")
      .setDesc("Use S3-pro-free for free fair-use synthesis; s3-pro is billed.")
      .addDropdown((dropdown) => {
        for (const model of FISH_AUDIO_MODELS) {
          dropdown.addOption(model.id, model.name);
        }
        dropdown.setValue(this.plugin.settings.fishModel);
        dropdown.onChange(async (value) => {
          this.plugin.settings.fishModel = value as FishAudioModel;
          await this.plugin.saveSettings();
        });
      });
  }

  private renderVoiceSection(container: HTMLElement): void {
    new Setting(container).setName("Voice").setHeading();
    const { model } = this.plugin.settings;

    if (this.plugin.settings.provider === "fish") {
      new Setting(container)
        .setName("Voice ID (optional)")
        .setDesc("Fish audio reference_ID from the voice library. Leave blank to use the service default voice.")
        .addText((text) => {
          text
            .setPlaceholder("E.g., 9a9cf47702da476aa4629e2506d4a857")
            .setValue(this.plugin.settings.fishVoiceId)
            .onChange(async (value) => {
              this.plugin.settings.fishVoiceId = value.trim();
              await this.plugin.saveSettings();
            });
          text.inputEl.addClass("share-read-aloud-input-420");
        });

      container.createEl("p", {
        text: "Fish audio style controls can be written as bracketed directions in the note text. The mimo style instruction is not sent to fish audio.",
        cls: "setting-item-description",
      });
      return;
    }

    if (model === "mimo-v2.5-tts") {
      new Setting(container)
        .setName("Preset voice")
        .setDesc("Select a preset voice for synthesis")
        .addDropdown((dropdown) => {
          for (const v of PRESET_VOICES) {
            dropdown.addOption(v.id, `${v.name} (${v.language}, ${v.gender})`);
          }
          dropdown.setValue(this.plugin.settings.presetVoice);
          dropdown.onChange(async (value) => {
            this.plugin.settings.presetVoice = value;
            await this.plugin.saveSettings();
          });
        });
    }

    if (model === "mimo-v2.5-tts-voicedesign") {
      new Setting(container)
        .setName("Voice description")
        .setDesc("Describe the voice you want (e.g., '温柔的年轻女性，语速适中')")
        .addTextArea((text) => {
          text
            .setPlaceholder("A warm young female voice speaking at a moderate pace")
            .setValue(this.plugin.settings.voiceDesignPrompt)
            .onChange(async (value) => {
              this.plugin.settings.voiceDesignPrompt = value;
              await this.plugin.saveSettings();
            });
          text.inputEl.addClass("share-read-aloud-full-width");
          text.inputEl.rows = 3;
        });
    }

    if (model === "mimo-v2.5-tts-voiceclone") {
      new Setting(container)
        .setName("Voice clone audio path")
        .setDesc("Path to an audio sample file in your vault (.mp3 or .wav) for voice cloning")
        .addText((text) => {
          text
            .setPlaceholder("e.g., voices/sample.mp3")
            .setValue(this.plugin.settings.voiceCloneAudioPath)
            .onChange(async (value) => {
              this.plugin.settings.voiceCloneAudioPath = value.trim();
              await this.plugin.saveSettings();
            });
          text.inputEl.addClass("share-read-aloud-input-320");
        });
    }

    new Setting(container)
      .setName("Style instruction")
      .setDesc("Optional natural language style control (placed in user message)")
      .addTextArea((text) => {
        text
          .setPlaceholder(
            "E.g., 用温柔平稳的语调朗读，语速稍慢"
          )
          .setValue(this.plugin.settings.styleInstruction)
          .onChange(async (value) => {
            this.plugin.settings.styleInstruction = value;
            await this.plugin.saveSettings();
          });
        text.inputEl.addClass("share-read-aloud-full-width");
        text.inputEl.rows = 2;
      });

    container.createEl("p", {
      text: `Style tag examples: ${STYLE_TAG_EXAMPLES.join("  |  ")}`,
      cls: "setting-item-description",
    });
  }

  private renderPlaybackSection(container: HTMLElement): void {
    new Setting(container).setName("Playback").setHeading();

    new Setting(container)
      .setName("Default playback speed")
      .setDesc("Initial playback speed for tts audio")
      .addDropdown((dropdown) => {
        for (const speed of PLAYBACK_SPEEDS) {
          dropdown.addOption(String(speed), `${speed}x`);
        }
        dropdown.setValue(String(this.plugin.settings.playbackSpeed));
        dropdown.onChange(async (value) => {
          this.plugin.settings.playbackSpeed = parseFloat(value) as PlaybackSpeed;
          await this.plugin.saveSettings();
        });
      });

    new Setting(container)
      .setName("Target segment characters")
      .setDesc("Target character count per tts group. Short paragraphs are balanced into groups near this size; 300-500 is recommended.")
      .addText((text) => {
        text
          .setPlaceholder("300")
          .setValue(String(this.plugin.settings.maxSegmentChars))
          .onChange(async (value) => {
            const num = parseInt(value, 10);
            if (!isNaN(num) && num > 0) {
              this.plugin.settings.maxSegmentChars = num;
              await this.plugin.saveSettings();
            }
          });
      });

    new Setting(container)
      .setName("Concurrent prefetch groups")
      .setDesc(`How many TTS groups to prepare ahead of playback. API request starts are spaced by at least ${MIN_TTS_REQUEST_INTERVAL_MS / 1000}s. Default: ${DEFAULT_PREFETCH_COUNT}; max: ${MAX_PREFETCH_COUNT}.`)
      .addText((text) => {
        text
          .setPlaceholder(String(DEFAULT_PREFETCH_COUNT))
          .setValue(String(this.plugin.settings.prefetchCount))
          .onChange(async (value) => {
            const num = parseInt(value, 10);
            if (!isNaN(num) && num >= 1 && num <= MAX_PREFETCH_COUNT) {
              this.plugin.settings.prefetchCount = num;
              await this.plugin.saveSettings();
            }
          });
      });
  }

  private renderCacheSection(container: HTMLElement): void {
    new Setting(container).setName("Cache").setHeading();

    new Setting(container)
      .setName("Enable audio cache")
      .setDesc("Cache synthesized audio in indexeddb to avoid redundant API calls")
      .addToggle((toggle) => {
        toggle.setValue(this.plugin.settings.cacheEnabled);
        toggle.onChange(async (value) => {
          this.plugin.settings.cacheEnabled = value;
          await this.plugin.saveSettings();
          this.display();
        });
      });

    if (this.plugin.settings.cacheEnabled) {
      new Setting(container)
        .setName("Cache expiry (days)")
        .setDesc("Auto-remove cached audio older than this many days")
        .addText((text) => {
          text
            .setPlaceholder("7")
            .setValue(String(this.plugin.settings.cacheExpiryDays))
            .onChange(async (value) => {
              const num = parseInt(value, 10);
              if (!isNaN(num) && num > 0) {
                this.plugin.settings.cacheExpiryDays = num;
                await this.plugin.saveSettings();
              }
            });
        });
    }
  }

  private renderUiSection(container: HTMLElement): void {
    new Setting(container).setName("User interface").setHeading();

    new Setting(container)
      .setName("Show player bar")
      .setDesc("Display a floating player bar at the bottom during playback")
      .addToggle((toggle) => {
        toggle.setValue(this.plugin.settings.showPlayerBar);
        toggle.onChange(async (value) => {
          this.plugin.settings.showPlayerBar = value;
          await this.plugin.saveSettings();
        });
      });

    new Setting(container)
      .setName("Show notices")
      .setDesc("Display toast notifications for tts events (start, error, etc.)")
      .addToggle((toggle) => {
        toggle.setValue(this.plugin.settings.showNotice);
        toggle.onChange(async (value) => {
          this.plugin.settings.showNotice = value;
          await this.plugin.saveSettings();
        });
      });
  }
}
