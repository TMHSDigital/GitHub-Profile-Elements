#### Home lab
Two mini PCs and a Raspberry Pi in the hall cupboard:

| Service | Runs on | Why |
|---|---|---|
| ![Proxmox](https://img.shields.io/badge/Proxmox-E57000?style=flat-square&logo=proxmox&logoColor=white) | Mini PC 1 | Virtual machines for everything else, snapshotted before every upgrade |
| ![Home Assistant](https://img.shields.io/badge/Home%20Assistant-18BCF2?style=flat-square&logo=homeassistant&logoColor=white) | Raspberry Pi | Lights and heating, no cloud account needed |
| ![Jellyfin](https://img.shields.io/badge/Jellyfin-00A4DC?style=flat-square&logo=jellyfin&logoColor=white) | Mini PC 2 | Films and music for the TV |
| ![Pi-hole](https://img.shields.io/badge/Pi--hole-96060C?style=flat-square&logo=pihole&logoColor=white) | Raspberry Pi | Blocks ads and trackers for the whole house |
| ![Tailscale](https://img.shields.io/badge/Tailscale-242424?style=flat-square&logo=tailscale&logoColor=white) | All of it | Gets me in from outside without opening a port |

<sub>The configs are in [homelab](https://github.com/YOUR_HANDLE/homelab), minus the secrets. It has been down twice this year, both times my fault.</sub>
