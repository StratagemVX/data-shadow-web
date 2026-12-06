Add-Type -AssemblyName System.Speech
$root = "C:\Users\cheth\Downloads\Sharana's Project"
$proj = Join-Path $root "DataShadow_Video_Project"
$audioDir = Join-Path $proj "audio"
New-Item -ItemType Directory -Path $audioDir -Force | Out-Null

$ffmpeg = "C:\Users\cheth\AppData\Local\Programs\Python\Python312\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v9.0.2.exe"

$scenes = @(
  @{
    id = "scene_01"
    title = "Opening Title"
    spoken = "Meet Data Shadow Web, a browser-first privacy architecture built for the SpectoV Web Development challenge, project S N H W D zero three. Our goal is simple: process sensitive information where it belongs, and share only what a computation actually needs."
    subtitle = "Meet DataShadow Web, a browser-first privacy architecture built for the SpectoV Web Development challenge (SNH-WD-03). Process sensitive information where it belongs, and share only what a computation actually needs."
  },
  @{
    id = "scene_02"
    title = "Problem and Real-World Context"
    spoken = "Consider a website that only needs to check whether someone meets an age requirement. A centralized design might transmit the person's complete profile, including their name, birth date, email address, and other personal details. Yet the calculation only needs a small part of that information. Unnecessary collection increases data exposure and dependence on server availability. Data Shadow challenges this architectural assumption by asking whether the server needs that information at all."
    subtitle = "Centralized designs may transmit a complete profile even when a check only needs part of it. DataShadow challenges unnecessary collection by asking whether the server needs that information at all."
  },
  @{
    id = "scene_03"
    title = "Introducing the Solution"
    spoken = "Data Shadow reverses the default approach. Sensitive information is classified directly in the browser. A deterministic policy engine decides whether each supported operation should execute locally, remotely, or through a combination of both. If server processing is required, only an approved, purpose-specific representation is transmitted."
    subtitle = "DataShadow classifies sensitive fields in the browser. A deterministic policy engine routes each operation locally, remotely, or as a hybrid, transmitting only approved purpose-specific representations."
  },
  @{
    id = "scene_04"
    title = "Technical Architecture"
    spoken = "The frontend uses React, TypeScript, and Vite. Sensitive fields are classified into five levels, from public information to restricted credentials. The computation registry defines approved operations, while the policy engine evaluates sensitivity, connectivity, and sharing permissions. Web Workers perform supported local calculations. Remote requests pass through strict allowlist transformations before reaching the Fastify backend. Zod validates the request independently, and Postgres Q L compatible storage provides approved reference information. The browser then combines the server response with local context to reconstruct the result."
    subtitle = "React, TypeScript, and Vite classify fields into P0-P4 tiers. Web Workers run local calculations; remote calls pass allowlist minimization, Fastify + Zod .strict() validation, and PostgreSQL/PGlite storage before browser reconstruction."
  },
  @{
    id = "scene_05"
    title = "Website Walkthrough"
    spoken = "The application provides a guided workspace for understanding and controlling personal data processing. Its Privacy Lab makes classification, execution decisions, network requests, and reconstructed results visible. Additional sections explain privacy policies, architecture, offline behavior, and security verification. The core demonstration works without requiring users to create an account."
    subtitle = "The Privacy Lab makes classification, execution decisions, network requests, and reconstructed results visible. Additional views cover policies, architecture, offline behavior, and security assurance without mandatory login."
  },
  @{
    id = "scene_06"
    title = "Local Computation Demonstration"
    spoken = "Our first demonstration is local eligibility checking. The browser receives a synthetic personal profile and identifies its sensitive fields. Because the calculation can be completed entirely on the device, the policy engine selects local execution. The Web Worker calculates the result without sending the personal profile to the server. The network inspection confirms that this operation produces zero bytes of computation A P I payload. The result remains available without unnecessary server processing."
    subtitle = "Local eligibility checking classifies the synthetic profile and runs inside a browser Web Worker. Network inspection confirms 0 B of outbound computation API payload."
  },
  @{
    id = "scene_07"
    title = "Minimized Remote Computation"
    spoken = "Some operations require information that exists on a server. In this recommendation example, the browser converts relevant profile details into broader categories, such as an age band, a region, and selected interests. Direct identifiers are excluded from the approved request. The backend validates the minimized one hundred eighty seven byte payload and retrieves matching public resources. The browser then personalizes the response using information retained locally, preserving functionality without sending the complete profile."
    subtitle = "Minimized remote recommendations convert profile details into age band, broad region, and interests (187 B), excluding direct identifiers. The browser personalizes returned public resources locally."
  },
  @{
    id = "scene_08"
    title = "Hybrid Computation and Reconstruction"
    spoken = "The third demonstration shows hybrid computation. Private numerical inputs such as synthetic monthly income and savings remain inside the browser, while the backend supplies public regional reference coefficients. The browser combines both components locally to reconstruct the target reserve estimate. The server does not need the user's private income or savings values for this supported operation. This separation demonstrates how a personalized result can be produced without centralizing all inputs."
    subtitle = "Hybrid computation keeps synthetic income and savings on-device while fetching public regional coefficients (158 B). The browser calculates Target reserve = Income x Multiplier x Regional index locally."
  },
  @{
    id = "scene_09"
    title = "Offline Functionality and Blocked Transmission"
    spoken = "Data Shadow also addresses restricted connectivity. After the application has loaded, supported local computations continue when the network becomes unavailable. Remote-dependent operations clearly report their deferred state instead of fabricating successful results. The privacy policy also blocks disallowed raw profile exports at zero bytes. Connectivity problems do not silently weaken the application's privacy requirements."
    subtitle = "Offline mode keeps supported local computations running while remote operations defer cleanly. Blocked policy rules stop disallowed raw profile exports at 0 B."
  },
  @{
    id = "scene_10"
    title = "Security and Verification"
    spoken = "The security architecture uses independent backend validation, explicit outbound schemas, restricted Service Worker caching, and server-side access controls where applicable. Privacy tests inspect whether prohibited synthetic fields appear in computation requests. Security verification records distinguish implemented controls from unverified or planned protections. Data Shadow reduces unnecessary exposure, while transparently documenting its limitations rather than claiming perfect security or guaranteed anonymity."
    subtitle = "Security controls combine Zod .strict() validation, scrypt/CSRF session protections, restricted SW caching, and automated privacy tests, while transparently distinguishing verified from planned controls."
  },
  @{
    id = "scene_11"
    title = "Measurable Impact"
    spoken = "In the documented synthetic demonstration, the hypothetical full-profile request contains four hundred ninety one bytes. Local computation requires zero bytes of computation payload. The minimized remote request contains one hundred eighty seven bytes, while the hybrid request contains one hundred fifty eight bytes. These represent U T F eight payload reductions of one hundred percent, sixty-one point nine percent, and sixty-seven point eight percent respectively. These measurements quantify reduced request-body size, not formal anonymity or total network traffic."
    subtitle = "Measured UTF-8 computation payloads against a 491 B baseline: Local 0 B (100%), Remote 187 B (61.9% reduction), Hybrid 158 B (67.8% reduction). Quantifies request-body size, not formal anonymity."
  },
  @{
    id = "scene_12"
    title = "Scalability and Real-World Applications"
    spoken = "The modular TypeScript architecture separates privacy classification, policy evaluation, and computation logic into reusable workspace packages. This creates a foundation for future integration into web forms, educational platforms, financial tools, and Software as a Service applications. The same approach could evolve into a privacy-focused developer S D K and configurable policy platform."
    subtitle = "Modular TypeScript packages (privacy-engine, policy-engine, computation-engine) provide a foundation for future developer SDKs and SaaS integrations."
  },
  @{
    id = "scene_13"
    title = "Professional Closing"
    spoken = "Data Shadow changes the question from how to protect all collected data, to why that data needs to be collected in the first place. Our project demonstrates a practical alternative: process locally, share minimally, and make privacy decisions visible. Thank you."
    subtitle = "DataShadow Web: Privacy made visible. Process locally, share minimally, and verify the result. Thank you."
  }
)

$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.SelectVoice("Microsoft Zira Desktop")
$synth.Rate = 1
$synth.Volume = 100

$timingList = @()
$cursorSec = 0.0
$concatFile = Join-Path $audioDir "concat_list.txt"
$concatLines = @()

foreach ($sc in $scenes) {
  $rawWav = Join-Path $audioDir "$($sc.id)_raw.wav"
  $normWav = Join-Path $audioDir "$($sc.id).wav"
  $synth.SetOutputToWaveFile($rawWav)
  $synth.Speak($sc.spoken)
  $synth.SetOutputToNull()

  # Convert to 48kHz stereo PCM WAV with 0.6s tail pad for clean pacing
  & $ffmpeg -y -i $rawWav -af "aresample=48000,apad=pad_dur=0.6" -ac 2 -ar 48000 $normWav 2>$null
  Remove-Item $rawWav -Force

  # Read WAV duration from header (48kHz * 2ch * 2bytes = 192000 bytes/sec after 44-byte header)
  $bytes = (Get-Item $normWav).Length
  $dur = [math]::Round(($bytes - 44) / 192000.0, 3)

  $timingList += [PSCustomObject]@{
    id = $sc.id
    title = $sc.title
    startSec = [math]::Round($cursorSec, 3)
    endSec = [math]::Round($cursorSec + $dur, 3)
    durationSec = $dur
    subtitle = $sc.subtitle
    spoken = $sc.spoken
    wav = $normWav
  }
  $concatLines += "file '$($sc.id).wav'"
  $cursorSec += $dur
}

$synth.Dispose()
$concatLines | Set-Content -Path $concatFile -Encoding Ascii

$fullWav = Join-Path $root "DataShadow_Female_Voiceover.wav"
& $ffmpeg -y -f concat -safe 0 -i $concatFile -af "loudnorm=I=-16:TP=-1.0:LRA=11" -ar 48000 -ac 2 $fullWav 2>$null

$timingJson = Join-Path $proj "scenes_timing.json"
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
  $eSrt = Format-SrtTime ($t.endSec - 0.15)
  $sVtt = Format-VttTime $t.startSec
  $eVtt = Format-VttTime ($t.endSec - 0.15)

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

Write-Output "Total voiceover duration: $([math]::Round($cursorSec, 2))s ($([math]::Round($cursorSec/60.0, 2)) min)"
