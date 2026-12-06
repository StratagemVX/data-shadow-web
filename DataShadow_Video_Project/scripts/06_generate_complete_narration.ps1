Add-Type -AssemblyName System.Speech
$root = "C:\Users\cheth\Downloads\Sharana's Project"
$proj = Join-Path $root "DataShadow_Video_Project"
$audioDir = Join-Path $proj "audio"
$finalAudioDir = Join-Path $audioDir "final_scenes"
New-Item -ItemType Directory -Path $finalAudioDir -Force | Out-Null

$ffmpeg = "C:\Users\cheth\AppData\Local\Programs\Python\Python312\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v9.0.2.exe"

$scenes = @(
  @{
    id = "scene_02"
    title = "Problem and Real-World Context"
    spoken = "Consider a website that only needs to check whether someone meets an age requirement. A centralized design might send the person's complete profile, including their name, date of birth, email address, and phone number, to a server. Yet the calculation only needs a small part of that information. Unnecessary collection increases data exposure and depends on constant server connectivity. Data Shadow asks a simpler question: does the server need that information at all?"
    subtitle = "Centralized designs may send a complete profile even when a check only needs part of it. DataShadow asks: does the server need that information at all?"
  },
  @{
    id = "scene_03"
    title = "Introducing the Solution"
    spoken = "Data Shadow reverses the default approach. Sensitive information is classified directly inside the browser. A deterministic policy engine decides whether each operation runs locally, remotely, or as a hybrid. When server processing is required, only an approved, purpose-specific representation leaves your device."
    subtitle = "DataShadow classifies sensitive fields in the browser and routes operations locally, remotely, or as a hybrid, sharing only approved representations."
  },
  @{
    id = "scene_04"
    title = "Technical Architecture"
    spoken = "The frontend is built with React, TypeScript, and Vite. Sensitive fields are classified into five levels, from P zero public information to P four restricted credentials, with unknown fields defaulting to P three. The policy engine evaluates sensitivity, consent, and connectivity. Web Workers run local calculations off the main thread. Remote requests pass through allowlist transformations before reaching the Fastify backend, where Zod validates every field strictly and Postgres Q L compatible storage provides public reference data. The browser then combines the response with local context to reconstruct the final result."
    subtitle = "React, TypeScript, and Vite classify P0-P4 fields. Web Workers run local logic; remote calls pass allowlist minimization, Fastify + Zod .strict(), and PostgreSQL/PGlite."
  },
  @{
    id = "scene_05"
    title = "Website Walkthrough"
    spoken = "The application gives users a clear workspace to understand and control personal data processing. The Privacy Lab makes classification, execution decisions, outbound network requests, and reconstructed results visible in real time. Other sections explain privacy policies, architecture boundaries, offline behavior, and security verification, and everything in the core demo works without creating an account."
    subtitle = "The Privacy Lab makes classification, execution decisions, network requests, and reconstructed results visible without requiring an account."
  },
  @{
    id = "scene_06"
    title = "Local Computation Demonstration"
    spoken = "Our first demonstration is local eligibility checking. The browser holds a synthetic personal profile in memory and classifies its sensitive fields. Because eligibility can be evaluated completely on-device, the policy engine selects local execution. The Web Worker calculates the result without sending the profile to the server, and the Network Inspector confirms zero bytes of computation A P I payload."
    subtitle = "Local eligibility checking runs inside a browser Web Worker. Network inspection confirms 0 B of outbound computation API payload."
  },
  @{
    id = "scene_07"
    title = "Minimized Remote Computation"
    spoken = "Some operations need catalog data stored on a server. In this recommendation scenario, the browser converts profile details into broader categories, like age band, broad region, and topic interests, while stripping direct identifiers. The server receives only a one hundred eighty seven byte minimized request, returns matching public resources, and the browser personalizes the recommendations locally."
    subtitle = "Minimized remote recommendations send only age band, broad region, and interests (187 B), and the browser personalizes public resources locally."
  },
  @{
    id = "scene_08"
    title = "Hybrid Computation and Reconstruction"
    spoken = "The third demonstration shows hybrid computation. Private financial inputs like synthetic monthly income and savings stay inside the browser, while the server supplies public regional benchmark coefficients using a one hundred fifty eight byte request. The browser then combines both locally to calculate the target reserve estimate, so the server never sees your private income or savings."
    subtitle = "Hybrid computation keeps private income and savings on-device while fetching public regional coefficients (158 B) to reconstruct target reserve locally."
  },
  @{
    id = "scene_09"
    title = "Offline Functionality and Blocked Transmission"
    spoken = "Data Shadow also handles restricted connectivity. Once loaded, local computations continue working even when the network is disconnected, while remote operations defer cleanly instead of faking results. At the same time, the privacy policy blocks disallowed raw profile exports at zero bytes, so connectivity changes never weaken privacy rules."
    subtitle = "Offline mode keeps local computations running while remote calls defer cleanly. Policy rules block disallowed raw exports at 0 B."
  },
  @{
    id = "scene_10"
    title = "Security and Verification"
    spoken = "On the security side, the backend enforces strict Zod schemas, scrypt password hashing, H T T P only session cookies, and C S R F protection for optional accounts, while Service Worker caching excludes private compute and authentication routes. Automated privacy tests verify that prohibited fields never appear in outbound payloads. Our Security Assurance page clearly separates verified controls from planned audits, without claiming perfect security."
    subtitle = "Security controls combine Zod .strict(), scrypt, HttpOnly cookies, CSRF protection, restricted SW caching, and automated privacy tests."
  },
  @{
    id = "scene_11"
    title = "Measurable Impact"
    spoken = "Against a hypothetical four hundred ninety one byte full-profile baseline, local computation sends zero bytes, a one hundred percent payload reduction. Minimized remote recommendations send one hundred eighty seven bytes, a sixty-one point nine percent reduction, and hybrid estimation sends one hundred fifty eight bytes, a sixty-seven point eight percent reduction. These figures measure reduced request-body size, not formal anonymity."
    subtitle = "Measured UTF-8 computation payloads vs. 491 B baseline: Local 0 B (100%), Remote 187 B (61.9%), Hybrid 158 B (67.8% reduction)."
  },
  @{
    id = "scene_12"
    title = "Scalability and Real-World Applications"
    spoken = "Because the privacy classifier, policy engine, and computation engine are separated into modular TypeScript packages, this architecture can extend into a reusable developer S D K for web forms, education platforms, financial tools, and enterprise Software as a Service applications."
    subtitle = "Modular TypeScript packages (privacy-engine, policy-engine, computation-engine) provide a foundation for future SDK and SaaS integrations."
  },
  @{
    id = "scene_13"
    title = "Professional Closing"
    spoken = "Data Shadow shifts the question from how to protect all collected data, to why that data needs to be collected in the first place. Process locally, share minimally, and make privacy decisions visible. Thank you."
    subtitle = "DataShadow Web: Process locally, share minimally, and make privacy decisions visible. Thank you."
  }
)

$timingList = @()
$cursorSec = 0.0
$concatLines = @()

# Scene 01: User's enhanced original voice recording
$introSrc = Join-Path $audioDir "user_intro_enhanced.wav"
$introDst = Join-Path $finalAudioDir "scene_01.wav"
& $ffmpeg -y -i $introSrc -af "apad=pad_dur=0.5" -ar 48000 -ac 2 $introDst 2>$null
$introBytes = (Get-Item $introDst).Length
$introDur = [math]::Round(($introBytes - 44) / 192000.0, 3)

$timingList += [PSCustomObject]@{
  id = "scene_01"
  title = "Opening Title & Presenter Introduction"
  source = "Original user recording (Sharanagouda B)"
  startSec = 0.0
  endSec = $introDur
  durationSec = $introDur
  subtitle = "Hi, I am Sharanagouda B, final-year B.E. ECE student. I have developed DataShadow Web. Thank you."
  wav = $introDst
}
$concatLines += "file 'scene_01.wav'"
$cursorSec += $introDur

# Scenes 02-13: Licensed local narration (Microsoft David Desktop)
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.SelectVoice("Microsoft David Desktop")
$synth.Rate = 0
$synth.Volume = 100

foreach ($sc in $scenes) {
  $rawWav = Join-Path $finalAudioDir "$($sc.id)_raw.wav"
  $normWav = Join-Path $finalAudioDir "$($sc.id).wav"
  $synth.SetOutputToWaveFile($rawWav)
  $synth.Speak($sc.spoken)
  $synth.SetOutputToNull()

  & $ffmpeg -y -i $rawWav -af "highpass=f=80,lowpass=f=12000,equalizer=f=3000:width_type=h:width=2000:g=1.5,aresample=48000,apad=pad_dur=0.5,loudnorm=I=-16:TP=-1.0:LRA=11" -ac 2 -ar 48000 $normWav 2>$null
  Remove-Item $rawWav -Force

  $bytes = (Get-Item $normWav).Length
  $dur = [math]::Round(($bytes - 44) / 192000.0, 3)

  $timingList += [PSCustomObject]@{
    id = $sc.id
    title = $sc.title
    source = "Local narration (Microsoft David Desktop)"
    startSec = [math]::Round($cursorSec, 3)
    endSec = [math]::Round($cursorSec + $dur, 3)
    durationSec = $dur
    subtitle = $sc.subtitle
    wav = $normWav
  }
  $concatLines += "file '$($sc.id).wav'"
  $cursorSec += $dur
}

$synth.Dispose()
$concatFile = Join-Path $finalAudioDir "concat_final.txt"
$concatLines | Set-Content -Path $concatFile -Encoding Ascii

$fullNarration = Join-Path $root "DataShadow_Complete_Narration.wav"
& $ffmpeg -y -f concat -safe 0 -i $concatFile -af "loudnorm=I=-16:TP=-1.0:LRA=11" -ar 48000 -ac 2 $fullNarration 2>$null

$timingJson = Join-Path $proj "final_scenes_timing.json"
$timingList | ConvertTo-Json -Depth 4 | Set-Content -Path $timingJson -Encoding UTF8

function Format-SrtTime([double]$sec) {
  $ts = [TimeSpan]::FromSeconds($sec)
  return "{0:00}:{1:00}:{2:00},{3:000}" -f $ts.Hours, $ts.Minutes, $ts.Seconds, $ts.Milliseconds
}
function Format-VttTime([double]$sec) {
  $ts = [TimeSpan]::FromSeconds($sec)
  return "{0:00}:{1:00}:{2:00}.{3:000}" -f $ts.Hours, $ts.Minutes, $ts.Seconds, $ts.Milliseconds
}

$srtLines = @()
$vttLines = @("WEBVTT", "")
$idx = 1
foreach ($t in $timingList) {
  $sSrt = Format-SrtTime $t.startSec
  $eSrt = Format-SrtTime ($t.endSec - 0.1)
  $sVtt = Format-VttTime $t.startSec
  $eVtt = Format-VttTime ($t.endSec - 0.1)

  $srtLines += "$idx"
  $srtLines += "$sSrt --> $eSrt"
  $srtLines += $t.subtitle
  $srtLines += ""

  $vttLines += "$sVtt --> $eVtt"
  $vttLines += $t.subtitle
  $vttLines += ""
  $idx++
}

$srtLines | Set-Content -Path (Join-Path $root "DataShadow_Subtitles.srt") -Encoding UTF8
$vttLines | Set-Content -Path (Join-Path $root "DataShadow_Subtitles.vtt") -Encoding UTF8

Write-Output "Complete narration duration: $([math]::Round($cursorSec, 2))s ($([math]::Round($cursorSec/60.0, 2)) min)"
