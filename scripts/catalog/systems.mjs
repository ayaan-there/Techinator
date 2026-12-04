import { e, group } from './helpers.mjs';

const systems = [
  e('Linux', 'Linux_kernel', ['kernel', 'open-source', 'linus-torvalds', 'unix-like', 'servers'], { open_source: true, country: 'International' }),
  e('Ubuntu', 'Ubuntu', ['debian-based', 'canonical', 'desktop', 'servers', 'apt'], { open_source: true, country: 'United Kingdom' }),
  e('Debian', 'Debian', ['community-driven', 'apt', 'stable', 'universal-os', 'gnu'], { open_source: true, country: 'International' }),
  e('Fedora Linux', 'Fedora_Linux', ['red-hat', 'community-driven', 'rpm', 'cutting-edge', 'workstation'], { open_source: true, country: 'United States', aliases: ['Fedora'] }),
  e('Arch Linux', 'Arch_Linux', ['rolling-release', 'pacman', 'do-it-yourself', 'lightweight', 'aur'], { open_source: true, country: 'International' }),
  e('Red Hat Enterprise Linux', 'Red_Hat_Enterprise_Linux', ['red-hat', 'enterprise', 'rpm', 'commercial-support', 'servers'], { open_source: true, country: 'United States', aliases: ['RHEL'] }),
  e('CentOS', 'CentOS', ['red-hat', 'community-driven', 'rpm', 'servers', 'rebuild'], { open_source: true, country: 'International' }),
  e('openSUSE', 'OpenSUSE', ['suse', 'rpm', 'yast', 'german', 'rolling-option'], { open_source: true, country: 'Germany' }),
  e('Alpine Linux', 'Alpine_Linux', ['musl', 'busybox', 'containers', 'lightweight', 'security-focused'], { open_source: true, country: 'International' }),
  e('Kali Linux', 'Kali_Linux', ['debian-based', 'cybersecurity', 'penetration-testing', 'offensive-security', 'security-tools'], { open_source: true, country: 'International' }),
  e('Microsoft Windows', 'Microsoft_Windows', ['microsoft', 'desktop', 'proprietary', 'personal-computing', 'nt-family'], { open_source: false, country: 'United States', aliases: ['Windows'] }),
  e('Windows 10', 'Windows_10', ['microsoft', 'desktop', 'proprietary', 'nt-family', 'windows-as-a-service'], { open_source: false, country: 'United States' }),
  e('Windows 11', 'Windows_11', ['microsoft', 'desktop', 'proprietary', 'nt-family', 'centered-taskbar'], { open_source: false, country: 'United States' }),
  e('macOS', 'MacOS', ['apple', 'desktop', 'unix-like', 'darwin', 'macintosh'], { open_source: false, country: 'United States' }),
  e('iOS', 'IOS', ['apple', 'iphone', 'mobile', 'touch-interface', 'darwin'], { open_source: false, country: 'United States' }),
  e('Android', 'Android_(operating_system)', ['google', 'mobile', 'linux-kernel', 'open-source', 'touch-interface'], { open_source: true, country: 'United States' }),
  e('ChromeOS', 'ChromeOS', ['google', 'chrome-browser', 'chromebook', 'linux-kernel', 'cloud-focused'], { open_source: null, country: 'United States' }),
  e('FreeBSD', 'FreeBSD', ['bsd', 'unix-like', 'servers', 'jails', 'berkeley'], { open_source: true, country: 'International' }),
  e('OpenBSD', 'OpenBSD', ['bsd', 'security-focused', 'openssh', 'correctness', 'theo-de-raadt'], { open_source: true, country: 'Canada' }),
  e('NetBSD', 'NetBSD', ['bsd', 'portability', 'embedded', 'unix-like', 'cross-platform'], { open_source: true, country: 'International' }),
  e('Solaris', 'Solaris_(operating_system)', ['sun-microsystems', 'oracle', 'unix', 'sparc', 'zfs'], { open_source: null, country: 'United States' }),
  e('AIX', 'IBM_AIX', ['ibm', 'unix', 'power-architecture', 'enterprise', 'servers'], { open_source: false, country: 'United States' }),
  e('z/OS', 'Z/OS', ['ibm', 'mainframe', 'enterprise', 'batch-processing', '64-bit'], { open_source: false, country: 'United States' }),
  e('HarmonyOS', 'HarmonyOS', ['huawei', 'distributed', 'mobile', 'internet-of-things', 'microkernel'], { open_source: null, country: 'China' }),
  e('TempleOS', 'TempleOS', ['terry-davis', 'hobby-os', 'holy-c', 'biblical-theme', '64-bit'], { open_source: true, country: 'United States' }),
];

export const operatingSystems = group('os', ['operating-system', 'software', 'computing-platform'], systems);
