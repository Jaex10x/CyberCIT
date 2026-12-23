# Simulated Linux machine for Lab 1.1 (Nmap)

Approved 2026-12-20.

## Intent
Students practice Nmap inside CyberCIT. Lab 1.1, "Learn Nmap Basic Command Syntax",
follows the learning path of LabEx lab 415919 in CyberCIT's own design, with
instructions in our own words.

## Approaches
- **Simulated terminal in the browser (chosen).** Free, instant, safe, and keeps the
  site's "no virtual machines" promise. Supports only the commands we build.
- **Real container per student.** Every command works, but needs a paid server,
  session limits and abuse protection.

## What it does
- Terminal on the left, steps (when opened) on the right; stacked on small screens.
- Five steps: check Nmap, start a listener, scan one port and save it, detect the
  version, scan a range. Then a summary.
- Several terminal tabs share one machine. Port 7777 is open only while a listener
  runs. Files can be read with `cat` and `nano`. Unknown commands give bash errors.
  Ctrl+C, history and Tab completion work.
- **Check step** looks at what the student did and says what is missing.
- Four test cases: listener, saved scan, version scan, range scan. All four pass the lab.
- **Reset machine** starts over. No timer.
- The lab fills the screen with an Ubuntu-style desktop (`data-theme="linux"`), without the
  site header: click a preview to start it. The steps open from a desktop icon.
  Other labs can reuse the machine.

## Not included
- Saving progress (the site has none yet; a refresh resets it).
- Real network traffic, or a full bash.

## Builder's calls
- Machine code is plain JS with no React, tested with `node --test`. No new dependencies.
- A saved file counts only if it holds output from a scan that was really run.
- User `student`, own address 172.18.0.3, range 172.18.0.1-10.
