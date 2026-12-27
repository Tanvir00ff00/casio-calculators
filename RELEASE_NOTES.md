# Casio Calculators 1.2.1

- **Android** uses more of the available height on tall displays while keeping the keypad visible and touch aligned. The APK uses the existing release certificate.
- **Linux x64** includes a Debian package and a portable archive for Ubuntu 24.04. Install the package with `sudo apt install ./Casio-Calculators.deb` to add an app menu entry, or extract the portable archive and run `./casio-calculators`.
- The Linux build uses the shared protected asset bundle, strips debug symbols, disables ordinary process dumps, and verifies the checksum before applying a portable update.
- **Windows x64** includes the installer and the portable edition.

The 57 calculator profiles are stored on the device for offline calculation. Update checks and downloads use the internet.
