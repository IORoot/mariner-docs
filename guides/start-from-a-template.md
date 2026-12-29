# Start from a template

The playground has 21 finished diagrams to start from. This page shows them all, so that you can pick the one closest to what you want to draw.

**Open in the playground** opens the template as a diagram of your own. Nothing is saved until you change it. In the playground itself, the same templates are in the [Library](/guides/use-the-playground#the-library).

To change one:

1. Delete what you don't have. Click a thing in the diagram and press <kbd>Delete</kbd>, which also takes away its lines.
2. Rename what is left. Click it and type in the panel, or change the text in the Code tab.
3. Add what is missing from the Library.

To put one on your own page, copy its text from here. [Quick start](/quick-start/browser) shows where it goes.

## Homes and small networks

### Home network

Wired devices and a separate wireless network.

[Open in the playground](https://marinerjs.com/playground/#text=hVXLbtswELzrKxYEfCuTtqdCBQqkeTQBXMNoguQQ-EBLtEVYIlWRsuEW_vfysXIpyXFOXGt3hsvhLD2ZwL2qOEhudqrZpLATDc8h51uRcQ1M5sBA85o1zHCfLLnWXflFkpWqzaGwFFRIwxubAPKAEUn-KMl9FojbhsDrkpdql_YRH2DN6hQ-fV7A3wRAt0tH40t4vrbYWdgO3C_iawAqlfMqFIWQPDzOw1fiCxrVWvpQgbFvoktcws399dy21Ih1YahapREbtvRlYakOg56CROTFL9Or2eBUrsnuRB8X2K3eCZMVoQBj8kOs2VIYzIWms1JwifvkXG-MqoHchGCwT4DFjQJIpkPSBeSOVaLcw0rYOxufE-n7BGYbknYlU7EVcm3lUhU8PY8J7B7vyeTNYpWid2KM9zoO7h6AZdZ4mtZKdDqwGikwBz4X9CpZ7STydRiTqV8HarHBQeuisyYNIZm7ZdxlYB2oxJZld0yMyZNfB7uOwYfkkCSTCcyLvRYZK_2IDecKMiUlz4y9ALMHoaGVuS3JDM8vkv6wUUrjIUjBTUFbl0Ju4FXk3aTpmoaPiySqPoJxJFK4NUXgfbmaRfgdkwjEyiMSzRwhpz1kyWR_ZwQcCTqXRwz_0ZikmRP3DQJn9ZNgmzgLtB4_iTPbszDW6_US5uo2ArOB0Lb6iESDphDcHIvkEnYgVuIELPhzjPLf3wKhLceokECYc-Iv_rvl2tjHvuHQ2eyrs6BhQlbuOcqV_S-QyoCoavugxO5EP3a3SOm3-FYef34_cZv-QcKeUZOzOJQnwP4B&name=Home+network&renderer=)

```mariner-picture large
%% Home network: wired devices and a separate wireless network.
cloud home-internet "Internet"
zone home "Home" [below: home-internet, gap: 12] {
  subnet home-edge "Network edge" {
    modem home-modem "ISP modem"
    router home-router "Home router / DHCP" [right-of: home-modem, gap: 8]
  }
  subnet home-wired "Wired LAN" [below: home-edge, gap: 10] {
    switch home-switch "Gigabit switch"
    client home-desktop "Desktop" [below: home-switch, gap: 8]
    nas home-nas "Family files" [right-of: home-desktop, gap: 8]
    tv home-tv "Living room TV" [right-of: home-nas, gap: 8]
  }
  subnet home-wireless "Wi-Fi" [right-of: home-wired, gap: 12] {
    access-point home-ap "Wi-Fi access point"
    laptop home-laptop "Laptop" [below: home-ap, gap: 8]
    phone home-phone "Phone" [right-of: home-laptop, gap: 8]
    tablet home-tablet "Tablet" [below: home-laptop, gap: 8]
  }
}

%% Physical and wireless network connectivity is undirected.
home-internet --- home-modem : ISP uplink [id: home-isp-uplink]
home-modem --- home-router : Ethernet WAN [id: home-wan]
home-router --- home-switch : Ethernet LAN [id: home-lan-uplink]
home-switch --- home-desktop : Ethernet [id: home-desktop-cable]
home-switch --- home-nas : Ethernet [id: home-nas-cable]
home-switch --- home-tv : Ethernet [id: home-tv-cable]
home-switch --- home-ap : Ethernet / PoE [id: home-ap-uplink]
home-ap --- home-laptop : Wi-Fi [id: home-laptop-wifi]
home-ap --- home-phone : Wi-Fi [id: home-phone-wifi]
home-ap --- home-tablet : Wi-Fi [id: home-tablet-wifi]

%% Requests are directed; containment does not imply connectivity.
home-desktop --> home-nas : SMB [id: home-desktop-files]
home-laptop --> home-nas : SMB [id: home-laptop-files]
```

### Nomad

A travelling set-up on the Internet, beside a home network with its own modem.

[Open in the playground](https://marinerjs.com/playground/#text=fZNBb-IwEIXv-RUjS9ycCgiUNreq6morrRBaDj1UHNLEu7Ea7Cg20HbV_772eEJMS3tAM_F8b0wej9EIlnpbVDkUYLtiL5pGqr9ghE13LWgFthZwr6zolLAcnoSRlXBsrbcC3NFBd89wkLYGaQ3og4KtrsT2IikbvatA-d2pJD2wfhODx8LmMOWT8SZ500oQiS3Db0RIOuPTBQcj30QO2fTlcrqBfwmEa0gVena_XoVjkk4mPNs4tNM7dyux9MB-Y-3JMZ9cefQg_8i01ta02pLAHwF7kOkP2dMZz3BxU7RWt8TRA_uFldAZn4892dbDO4aerXzpfRgj9x6s8N6SEz9d26-64tPL3ojZ9ctsERuBGvLBi06NuD4xAtneB4S7EzMWfDL3uBHdvsepZ2usx7fLECwbKZQNIPXsFuuwMpCqMAHzDVverAnI5gi8J8loBKv61ciyaKBQlftFOtEIY45hK7VSorRyL-0rSAM7VTmktKK6SD7ELU3Tk4Tk4COya13En-FRutCTwLRpON0kMT_oya0c7tz_AXc_3CzjFYdC9VpiBzEmKJLGMp-306uRHsQUqxwwgbE2TJD_QhuSdkaKA6Q5WJ27T7s5Z16Uqs_e4XCwLtoUyY5bvnEQ52hgTB6VFL2PBkaztCyeGvGFnAJ5Vh5m38p9UM9q3YCE_wE&name=Nomad&renderer=)

```mariner-picture large
%% Nomad: a travelling set-up on the Internet, beside a home network with its own modem.
cloud nomad-internet "Internet" [at: 2,10]
zone nomad-zone "Nomad" [at: -4,27, size: 32x62] {
  modem nomad-modem "ISP modem" [at: 11,3]
  router nomad-router "Router" [at: 10,18]
  wifi-hotspot nomad-wifi "Wi-Fi" [at: 13,33]
  laptop nomad-laptop "Laptop" [at: 4,50]
  phone nomad-phone "Phone" [at: 20,50]
}
zone home-zone "Home" [at: 48,26, size: 49x47] {
  modem home-modem "Home modem" [at: 19,3]
  router home-router "Home router" [at: 17,15]
  server home-server "Server" [at: 4,35]
  client home-client "Client" [at: 17,35]
  nas home-nas "NAS" [at: 35,35]
}

%% Physical and wireless network connectivity is undirected.
nomad-internet --- nomad-modem : ISP uplink [id: nomad-isp-uplink]
nomad-modem --- nomad-router : Ethernet WAN [id: nomad-wan]
nomad-router --- nomad-wifi : Ethernet [id: nomad-wifi-uplink]
nomad-wifi --- nomad-laptop : Wi-Fi [id: nomad-laptop-wifi]
nomad-wifi --- nomad-phone : Wi-Fi [id: nomad-phone-wifi, to: top]
nomad-internet --- home-modem : ISP uplink [id: home-isp-uplink, to: top]
home-modem --- home-router : Ethernet WAN [id: home-wan]
home-router --- home-server : Ethernet [id: home-server-cable]
home-router --- home-client : Ethernet [id: home-client-cable]
home-router --- home-nas : Ethernet [id: home-nas-cable]
```

### Small homelab

Separate management, workloads and storage.

[Open in the playground](https://marinerjs.com/playground/#text=fVVda9swFH33r7gY8la3256GB4MMOlpoQllK-zDyoNhKLGJLniU3y0b_-yRdybIcr0-Rde85up8niwVsGlLXUImG1mSXg6Qt6Yii0BBODrShXF3BSXTHWpBSAuElSCU6bbpOilr0JWhYxriiHacK0nt3SpM_glNrNNyQ3uELKfzc0Vqc8gh3BQfS5vDx0xb-JgCy3xky40HLgwavqTIxgPlKrQtAI0raWB88pfebR7xMrX3POnoyuRmX4SP9IXr9JtwMdh1Rxw6VysQ-D3Quos9byyVPTBWVtbpjurL1KZ3pgsSzj3ne4tRChT2bPT8_LNdxlUzWvkIfti79mrRKtNZOyoZxSJf2B--xBJJ2rzpX24Rzqz-YFJ1uRTjfjPp8kYPlnSZQ1L1UjjTMRfrijjPhjydpksQrNtDEyQqqaTb-9LzCFArBFWHcPdjQkhFdLfuD2V1E7cniDsY8ZiQzIiWTipjym-EE0ivREMUEj-OfJ2w78fts7Xhyk09q6KgOS1L0uAgvfvqd8XBrpmviDq6yMd3QgskKAXAirYf5TdfLje61rEhHhwVOI7cdKY59C-mDKHQO7kvD4lpo7zjkt2TXF0cXstjvJdPakd7yoju3Sr_lr5Bwthoh8iRZLOCxOktmYujbmvGj_GITlxg8qMpLk1-96yRSoCzLRqKQg1EFZIKfrHSyI9sM77ZJ8PXIQStyuNXPWdaX5TrAT4QjbvD0UCcOuQ0ZVNePX0VjZm8R79w9Gvc4h4kYBAbrEEU-YRht-XwMlZDqPQIzDTmMJy5gte09qBuZ_6HRPBCYTo_yNP8rfpT1Av3qqVR60nT5OWjp9_NY6mvG7Y5K7DvWLMu-XuZ_9_T0uIkUblpJLQpS1HQ7w4RL7UkmOK8ICERXDxy0DLEBat3ehaK6zeOsbQ40kbJ5dJA2pBjVyfNg59ffTcWeV1AyeZSB5rXxeuQ2xoYaYzerb6ba1jIA7WeMHSo09_Se1XT0rvONCYy_x4ap46SVlVB6evSIFTbZwFMbVXPOSOKAnsfrVBgbOmiYcx3InK-n-wc&name=Small+homelab&renderer=)

```mariner-picture large
%% Small homelab: separate management, workloads and storage.
cloud lab-internet "Internet"
zone lab-home "Homelab" [below: lab-internet, gap: 12] {
  subnet lab-edge "Network edge" {
    modem lab-modem "ISP modem"
    firewall lab-firewall "Router / firewall" [right-of: lab-modem, gap: 8]
    switch lab-switch "Managed switch" [right-of: lab-firewall, gap: 8]
  }
  subnet lab-management "Management VLAN" [below: lab-edge, gap: 10] {
    laptop lab-admin "Admin laptop"
    server lab-hypervisor "Hypervisor / management" [right-of: lab-admin, gap: 8]
  }
  cluster lab-workloads "Workload VLAN" [below: lab-management, gap: 10] {
    vm lab-services "Services VM"
    container lab-media "Media server" [right-of: lab-services, gap: 8]
    container lab-home-assistant "Home automation" [below: lab-services, gap: 8]
    proxy lab-proxy "Internal reverse proxy" [right-of: lab-home-assistant, gap: 8]
  }
  subnet lab-storage "Storage VLAN" [right-of: lab-workloads, gap: 12] {
    nas lab-nas "NAS / shared storage"
    nas lab-backup "Local backup NAS" [below: lab-nas, gap: 8]
  }
}
bucket lab-offsite "Encrypted offsite backup" [right-of: lab-home, gap: 12]

%% Physical uplinks; VLANs share the managed switch.
lab-internet --- lab-modem : ISP uplink [id: lab-isp-uplink]
lab-modem --- lab-firewall : Ethernet WAN [id: lab-wan]
lab-firewall --- lab-switch : VLAN trunk [id: lab-switch-trunk]
lab-switch --- lab-admin : Management VLAN [id: lab-admin-uplink]
lab-switch --- lab-hypervisor : VLAN trunk [id: lab-host-uplink]
lab-switch --- lab-nas : Storage VLAN [id: lab-nas-uplink]
lab-switch --- lab-backup : Storage VLAN [id: lab-backup-uplink]

%% Management and workload requests, then two backup destinations.
lab-admin --> lab-hypervisor : HTTPS / management [id: lab-admin-console]
lab-admin --> lab-proxy : HTTPS [id: lab-admin-services]
lab-proxy --> lab-services : HTTP [id: lab-proxy-services]
lab-proxy --> lab-media : HTTP [id: lab-proxy-media]
lab-proxy --> lab-home-assistant : HTTP [id: lab-proxy-automation]
lab-hypervisor --> lab-nas : NFS / VM disks [id: lab-vm-storage]
lab-media --> lab-nas : SMB / media [id: lab-media-storage]
lab-services --> lab-nas : NFS / files [id: lab-service-storage]
lab-nas --> lab-backup : Snapshot replication [id: lab-local-backup]
lab-backup --> lab-offsite : HTTPS / encrypted backup [id: lab-offsite-backup]
```

## Businesses and sites

### Small web business

A hosted application and a small staff office.

[Open in the playground](https://marinerjs.com/playground/#text=dVY9b9swEN31Kw4CvFVxW3QoNBQI2hQx0CJGHSBD4IGiaJu1IrIkZSMt_N975JGyZDlDIlF87933JbMZrF5Y08BRVFB1VrbC2hIY7JR1ogamdSM5c1K1wFo8gw1w69hmA2qzkVzcZLxRXQ32WBW8s069CGMh_9q_zmHROmFa4fLMiK3X8lhvQrZbRAZ6PObwXIlGHcux3jvYMl3Ch49r-JcBHDQP9_6Z3w6cRCNHZfZ5QAHYrsIvAaq7ClGQL-lJNwkH0ChWFxVrWMuFCQR0xmA2IL9_fFyuAgASIA-s06UNTBfil0YemBOj5CVzw-DIoxTZ-3XvixXmEJ3wdcmf8NccbpeLN8zWzLGz2XC6Zs97d8Wax1fMil4qHPKfrGVbbIEl1sUnIo_wquP7FK61wg1KDZ32WbJo1sjtzhVqU45Uo_XP6z4O_zNQrBjfdz6HC6sa5juwdyheTbSxBc7NkZ2yv6qlUKg7IacGp9OEHbsuKXyitAxyS7xC1FuUeiDJiybbSCOOYSoQb1SHvQ75L3rO-1vKnz1Kx3cBGV-TKB3HFSOxcdYY59iVhVayTU2HMYZ5fJLFdzkJkYSHIqdxiDTMUaMWB_TGjv0YJGHSQA3TTmnypH6RLeTfxAGpGqOnO4qcN1JEj_1dGAss9MP5vRZ27-GXAQTZcRK0kX6l0BjF95TIeL7o_UuNE7ZKNptBIu1eLc5qk2p7k43XWVEUw_KWibdYLeFZ1qM0HVm7zgbgxI0FL-HO7cI6nDBxfmS7J3JEJzJWeUCc41jenelMj6iI7WmhJCW1xoDgPxdHuZFXjQ0KdNXb_rrgrGrEVY1UlmsC8S6xfR3iWjbiTyeswz2lh-uMmj78CaJuDQFI68iPabW-jFZ4CbTDewcStNg5py35n8CJ7FcvEc-8iPF3RPKgROhXVdkvTSzU44-BXYT3sKlA3KfJ2zmo6rfgODNOGdzFYxkCk0hvOSmlPYrJb7l51X6T2pZpu1NooNdJvIiP3RNaZpyF1eoe3cGAnJE8_GMQQBf9VAvc_6-kMmiht6oxj7XUyjicvF4sfC3o65ti5_ZaLKcjGG7X_wE&name=Small+web+business&renderer=)

```mariner-picture large
%% Small web business: a hosted application and a small staff office.
cloud swb-customers "Customers / Internet"
region swb-hosting "Cloud hosting" [below: swb-customers, gap: 12] {
  vpc swb-vpc "Application network" {
    subnet swb-public "Public subnet" {
      load-balancer swb-ingress "HTTPS load balancer"
    }
    subnet swb-apps "Private application subnet" [below: swb-public, gap: 10] {
      server swb-web "Web / API"
    }
    subnet swb-data "Private data subnet" [below: swb-apps, gap: 10] {
      database swb-database "Managed Postgres"
      bucket swb-assets "Customer uploads" [right-of: swb-database, gap: 8]
    }
  }
  bucket swb-backups "Isolated database backups" [right-of: swb-vpc, gap: 12]
}
zone swb-office "Small office" [right-of: swb-hosting, gap: 14] {
  subnet swb-office-edge "Office network" {
    firewall swb-router "Router / firewall"
    switch swb-switch "Office switch" [below: swb-router, gap: 8]
    access-point swb-ap "Staff Wi-Fi" [right-of: swb-switch, gap: 8]
  }
  subnet swb-staff "Staff devices" [below: swb-office-edge, gap: 10] {
    laptop swb-admin "Developer laptop"
    client swb-operations "Operations desktop" [right-of: swb-admin, gap: 8]
    printer swb-printer "Office printer" [below: swb-admin, gap: 8]
  }
}

%% Office physical network.
swb-customers --- swb-router : Office ISP [id: swb-office-wan]
swb-router --- swb-switch : Ethernet [id: swb-office-uplink]
swb-switch --- swb-ap : Ethernet / PoE [id: swb-ap-uplink]
swb-ap --- swb-admin : Wi-Fi [id: swb-admin-wifi]
swb-switch --- swb-operations : Ethernet [id: swb-operations-cable]
swb-switch --- swb-printer : Ethernet [id: swb-printer-cable]

%% Public requests, private data access and staff administration.
swb-customers --> swb-ingress : HTTPS [id: swb-customer-https]
swb-ingress --> swb-web : HTTP [id: swb-ingress-web]
swb-web --> swb-database : Postgres / TLS [id: swb-web-database]
swb-web --> swb-assets : HTTPS / object storage [id: swb-web-assets]
swb-database --> swb-backups : Encrypted snapshots [id: swb-database-backup]
swb-admin --> swb-web : SSH / restricted admin [id: swb-admin-deploy]
swb-operations --> swb-ingress : HTTPS / staff portal [id: swb-staff-portal]
swb-operations --> swb-printer : IPP [id: swb-office-print]
```

### Medium business

Representative departmental clients and separate hosting.

[Open in the playground](https://marinerjs.com/playground/#text=nZfdb9s2EMDf_VccBOStStZiD4MHDGibFA0QZ14ddA-FHyiJsQnLlEZSMbwh__uO4ocoirbbviSSePfjffGOvrqCBa1Yt4eik4xTKecgaCuopFwRxV4oVLQlQu31ew1lzfBBAuEVSL1AFIVtIxXjm-tZWTddBfsemDOuqOBUQXbvnm6g7KRq9lTIbPZvw6mTbZ6fWUkhWxDGwbxk8K2gdXOYx7w3sCHtHN6-W8N_MwDZFRpthWi1QcwjVYdG7EC_Zb0UwDMT9EDq2kn69-xPs7n_cANfl49ZryQPTJVbp1I2AuEf9V-zgDYKttkqtH8ec62Zv60R9DqxU5KaSshW_b-vD-8fJ-5q252rv6ytE2N7ekhuv1kWKUtMorOvV6pJq5p2rGTy6JQUJfuJASH9vDOUb7B0qMAagOwueLGOTWLUoy84h1DvWshMOGidCRSde6Fi0slhl_MuPjNOuK7QT_bhlGtBLC44aJHeSUe-6KBTdE46xaSD411iJwUpdz4pVLzgOZDuvOJp95-SFTrK4jvvJOpQ4WQqPA2lasQRslv_eAO3j6ssIU1Fizn7skQJPO2CYAJSMfbQ0B2AiihSEEkDWl4VBujWJk6cYHEihwiao7olglbQvyUT3-8WBzjgFBjrrvXtxr6Stq2ZzlDynNj4D5U0e50JumENdyK290K27IqalWBasP2aYpru6oi_mrS9tKVb14_ZUjRVVyq9Dze91LXR8bFozaZuc7PoRLHzNKRCv2vtn08y2iV0gTulz09PyxXYr6YqXlNbCfaihw3aZh60VXoDOcmpsWpy_OJqO1Asjr9pIRnShtEE75f3mVWISwpV-pJaEE42WA1LjLO2e2ICCo4L6tUWRNGVu8EpTEa_e3YvmxqdqsB9MeUxBWN6RtUwu7oCW1Ht9ihZiccWu31TN5vj7-PZXTQdr4hgekoI08Hk9Sye1nmeT0bkHD7Y2wHcr5bwjVVROeUHwtezWC1A9aNzDndqa3ZRouO7EUhL5B0eBr7zpF4roIwG3hyG6ZngGdkLwGDIoHHR5EpAtfwFZNTW5xBOjATSyUfYkauTENjWHwR06rqRyUtS1NRjA4ejMJxHDhIRMHI3EYjz4LFUBI9jO0wTTL45y31UQ6CXuZh7HDanMbqdXwboZnCeURWXC0ZX8WlKv34JYqcJHlTzMKEYAY_RbcOP-X4GlaRv94L-01Fpb_i2vbfDNMChrA_89SxVjnn-RypTOOz1QK9QhKljolLd0qhKf5qplSfEqBh_nOoAE_KpCJjyMsPtBj5-WSQcR5nvsHBMwush9vF-5qfsC5HpMPp6W3yI4-ban5EZOGjA2B5b9389oEFPD6tp1ePcDDzTGwYAX6wrTlq5bZT-yekrcFr7Rj40R--fAt66eW2_xHZFJCsVkNz4HeJNeSmOrR7NCaadflZrnRimnuyuPY4cYsw5y7dKtTKAGIWAoW8sRn-kbiX1stfWomNNkzN3Y0kkrpcJE2eVkuG582GRNolyPM71PXSSuWRBGq9Wq89oE1qmBCs1F-8udTM-hEMjykm1Z3z9Pw&name=Medium+business&renderer=)

```mariner-picture large
%% Medium business: representative departmental clients and separate hosting.
cloud medium-internet "Internet / customers"
zone medium-office "Main office" [below: medium-internet, gap: 12] {
  subnet medium-edge "Network edge" {
    firewall medium-firewall "Office firewall / VPN"
    switch medium-core "Core switch" [right-of: medium-firewall, gap: 8]
  }
  subnet medium-sales "Sales VLAN" [below: medium-edge, gap: 10] {
    switch medium-sales-switch "Sales access switch"
    laptop medium-sales-client "Sales team" [below: medium-sales-switch, gap: 8]
  }
  subnet medium-engineering "Engineering VLAN" [right-of: medium-sales, gap: 10] {
    switch medium-eng-switch "Engineering access switch"
    client medium-eng-client "Engineering team" [below: medium-eng-switch, gap: 8]
  }
  subnet medium-finance "Finance VLAN" [right-of: medium-engineering, gap: 10] {
    switch medium-finance-switch "Finance access switch"
    client medium-finance-client "Finance team" [below: medium-finance-switch, gap: 8]
  }
  rack medium-services "Internal services VLAN" [below: medium-sales, gap: 12] {
    server medium-directory "Directory / DNS"
    server medium-erp "ERP / intranet" [right-of: medium-directory, gap: 8]
    database medium-erp-db "ERP database" [below: medium-directory, gap: 8]
    nas medium-files "Shared files" [right-of: medium-erp-db, gap: 8]
  }
  nas medium-backup "Office backup appliance" [right-of: medium-services, gap: 10]
}
region medium-hosting "Public cloud hosting" [right-of: medium-office, gap: 14] {
  vpc medium-vpc "Production network" {
    subnet medium-public "Public subnet" {
      load-balancer medium-ingress "Public HTTPS ingress"
    }
    subnet medium-private "Private workloads" [below: medium-public, gap: 10] {
      server medium-web "Website / customer API"
      database medium-web-db "Managed Postgres" [below: medium-web, gap: 8]
    }
  }
  bucket medium-offsite "Isolated offsite backups" [below: medium-vpc, gap: 10]
}

%% Office physical topology; departmental boundaries are VLANs.
medium-internet --- medium-firewall : Business ISP [id: medium-office-wan]
medium-firewall --- medium-core : Ethernet trunk [id: medium-core-uplink]
medium-core --- medium-sales-switch : Sales VLAN trunk [id: medium-sales-uplink]
medium-core --- medium-eng-switch : Engineering VLAN trunk [id: medium-eng-uplink]
medium-core --- medium-finance-switch : Finance VLAN trunk [id: medium-finance-uplink]
medium-sales-switch --- medium-sales-client : Ethernet [id: medium-sales-client-cable]
medium-eng-switch --- medium-eng-client : Ethernet [id: medium-eng-client-cable]
medium-finance-switch --- medium-finance-client : Ethernet [id: medium-finance-client-cable]
medium-core --- medium-directory : Server VLAN [id: medium-directory-uplink]
medium-core --- medium-erp : Server VLAN [id: medium-erp-uplink]
medium-core --- medium-erp-db : Server VLAN [id: medium-erp-db-uplink]
medium-core --- medium-files : Server VLAN [id: medium-files-uplink]
medium-core --- medium-backup : Backup VLAN [id: medium-backup-uplink]

%% Internal application requests and public production traffic.
medium-sales-client --> medium-directory : DNS / identity [id: medium-sales-identity]
medium-eng-client --> medium-directory : DNS / identity [id: medium-eng-identity]
medium-finance-client --> medium-directory : DNS / identity [id: medium-finance-identity]
medium-sales-client --> medium-erp : HTTPS / CRM [id: medium-sales-erp]
medium-finance-client --> medium-erp : HTTPS / accounting [id: medium-finance-erp]
medium-eng-client --> medium-files : SMB [id: medium-engineering-files]
medium-erp --> medium-erp-db : SQL / TLS [id: medium-erp-data]
medium-files --> medium-backup : Snapshot replication [id: medium-files-backup]
medium-erp-db --> medium-backup : Database backup [id: medium-erp-backup]
medium-backup --> medium-offsite : HTTPS / encrypted backup [id: medium-office-offsite]
medium-internet --> medium-ingress : HTTPS [id: medium-public-https]
medium-ingress --> medium-web : HTTP [id: medium-ingress-web]
medium-web --> medium-web-db : Postgres / TLS [id: medium-web-data]
medium-web-db --> medium-offsite : Encrypted snapshots [id: medium-cloud-backup]
medium-eng-client --> medium-web : SSH / restricted deploy [id: medium-production-admin]
```

### Large business

Representative sites and workloads, not every device.

[Open in the playground](https://marinerjs.com/playground/#text=nZhNb9w2EIbv_hWEAN-ipC16KLZAgd2mhQ24xsZrJIfAB1Li7gpWJJmk1nUK__cMv6ShSMl2L4lNDR--MxwOhz4_J1dUHDhhvawaLuWKCN4JLnmjqKpOnMhKcUloU5LHVtzXLS3lO9K0ivATF0-k5Keq4O_PirrtS1JrVl7JLqcku9xtyZp8IJeN4qLhKouMmDXaYCPyVVSHo8rb_Qrj3pED7Vbk51_uzr63DXefjg8ku-C0fOipgPkSZjNet48zU8l_Z4TInsE6AyDnJbif3fCyb0raKAIftadEj2dmBiH7SvBHWtdulv9Ve3nxafy6zhatWWi9Sfg6kp3q3-4MUj5Wqjg6o6IVXC_9J_zvv6ynrr-exEJSSpZdEYOep5EEk64VVHFDcz9-vlpfT4W5kPtd-enOxbioK0i6KS13w9nfVUObgkOqXNwQxek3maVk8OYAecxF1RxI9hf6xUlJeGYXWtaDsIMiTA8ECVrc-wQ0aU1rSHT_k-RCH5koV-eV6BlceGIJi1fqiWQfYYcL1cIh_EA-Xu-y2JaLDmTebMEAhAg6c74cMcyTkirKqOQjKi-ZpflP0WlLghoqh5SsoZSg9DADCUV2sTDdnvG5Z-BLcdSwjfnJVqkE6fjgo_mrjWYEyTmVejP1v3bEH3rR9moMJXzP3Yg13n3Mv6yvnVUWny0zw43YGbSAbZfOaho8tEAYvzAPDVTR_T6QTMxQEmlXmx7dOAyPXIfhC0dhCGkoXFGGBqHSpCFUBvhSqMwMHyozYzFUaIGFUFmoDRVyKx0qpGCadoIfqrZxdp1oy75QeiDb8Y6aNEaDVbMXECABv_YiOiBRNp66AoFzf_Vk25HoxnxSBsXOTLL317ZndVUElxYh-rbOGa114RR4DpQsoeOLrr2L29vtjrgPdo-eXVB7OW4u7Tqp9VUn7Tn8BqtSI1RVsLcThweBUcYEVZJ-19fZ-kSrmrKq1tXNJOh6dGVS2WBhPeULZ1Db1ttL3bVoJf4KTlSwkoGc6hsVunT6T25kqtvgw9zy4ZgKZynhqTtUO5kIQ8IxlnJss-QY5HRTMuyYG0k5xtKOPbvSwPrifsgwBr72escvZVvDjpfEjugD2vZN6jrBmYy6tuezs_Nzsj0-SfCmHrqsjqqj_B289HnYg7vNPXSc0JHwf7XvlXp_hhvLPM_jPmxFtm5zdaX5WpWo3XikTU7vEIOlGAwYO160IGOWwjwFrTyDuliTI4eulHGqMGkwOtJFmGvyRr-uQkX6VOXUmb1M0pLGw77Ail1kKVXLLDanK2KxFzxkE1VOQIJieljTb8EeNtAZYZaxwh-XeGHnaciuYXHXUgh25vZbwMXeJjrIFcEtZMzGUxJ0rHroCnUOm3Kig7nGNG-S1_g4RDrTpM0saX5ndPcZQLBr0OHB7Plo2XZzRXRBS02Gorc037aasDr0xxTuxwnBfMaAaWXB7R5sk-60_OWhX6xYjLZcrDAJliuicyg2Jwu3VitiupoZWcZyUVaClZY1oAZZ2KOJn66LAz_V0TzoIwdtgQ9QbtIUZXq3BVJ4JrA_Ey8XRRmLUBSeNEUtiDIGXpS-7ewLDS7NFo5ATZ_gqpcSeiX79xTcPAn-0MNs-T4Z4T9S993lVvICmgSfAKqHwlZHQTp1je970tsXwRmC-8ZiAe5M0tvwP5UbSEL5C_DXKR_gE-VR5R9XQEURXtr6Oe0HkleB_zoEPK79b2RjwpS-oNuWYNvaJ5WCQXgSTXqnAR9MGpPP2-soDxAGnZK3YMw0rGYpZEN1_2czFyRjMsBg-UCMvVt2n65Aze3VLrpc4NKZlmA_O3g_jT7B8Ak2RoR37vgyBHFKPMXV-LXYzSJ2qMwBZqTb55LFAnV4LAW3up1lbV_BYzFvM8cb9FkhIwg9ymb2w8wIdsQu_lYGCxhoTgDyVUN3DoLTb7oxc96ZOo2g_hWWo--LeP-W0m1fIZ46fTHIhnby2Co5s712DspjnbnLyOF16G7zSW63-73-Y9nYmeujtEzUNgmabaI87wc&name=Large+business&renderer=)

```mariner-picture large
%% Large business: representative sites and workloads, not every device.
cloud large-isp-a "ISP A / Internet"
cloud large-isp-b "ISP B / Internet" [right-of: large-isp-a, gap: 12]
zone large-hq "Headquarters" [below: large-isp-a, gap: 12] {
  subnet large-hq-edge "Redundant network edge" {
    firewall large-firewall-a "HQ firewall A"
    firewall large-firewall-b "HQ firewall B" [right-of: large-firewall-a, gap: 8]
    switch large-core-a "Core switch A" [below: large-firewall-a, gap: 8]
    switch large-core-b "Core switch B" [right-of: large-core-a, gap: 8]
  }
  subnet large-corporate "Corporate VLAN" [below: large-hq-edge, gap: 10] {
    client large-corporate-client "Finance / HR teams"
  }
  subnet large-engineering "Engineering VLAN" [right-of: large-corporate, gap: 10] {
    client large-engineering-client "Engineering teams"
  }
  rack large-internal "Internal services" [below: large-corporate, gap: 10] {
    server large-identity "Directory / DNS"
    server large-erp "ERP / intranet" [right-of: large-identity, gap: 8]
    database large-erp-db "ERP database" [below: large-identity, gap: 8]
    nas large-files "Corporate files" [right-of: large-erp-db, gap: 8]
  }
}
zone large-branches "Branch sites" [right-of: large-hq, gap: 14] {
  zone large-branch-east "East branch" {
    router large-east-router "East SD-WAN router"
    switch large-east-switch "East access switch" [below: large-east-router, gap: 8]
    client large-east-staff "East branch staff" [below: large-east-switch, gap: 8]
  }
  zone large-branch-west "West branch" [below: large-branch-east, gap: 10] {
    router large-west-router "West SD-WAN router"
    switch large-west-switch "West access switch" [below: large-west-router, gap: 8]
    client large-west-staff "West branch staff" [below: large-west-switch, gap: 8]
  }
}
region large-production "Separate production infrastructure" [below: large-hq, gap: 14] {
  vpc large-prod-network "Production network" {
    subnet large-prod-edge "Public edge" {
      load-balancer large-prod-ingress "Redundant HTTPS ingress"
    }
    cluster large-apps "Private application tier" [below: large-prod-edge, gap: 10] {
      rack large-az-a "Availability zone A" {
        server large-app-a "Web / API replica A"
        database large-db-primary "Database primary" [below: large-app-a, gap: 8]
      }
      rack large-az-b "Availability zone B" [right-of: large-az-a, gap: 10] {
        server large-app-b "Web / API replica B"
        database large-db-standby "Database standby" [below: large-app-b, gap: 8]
      }
    }
  }
  bucket large-backups "Isolated backup account" [right-of: large-prod-network, gap: 12]
}

%% Physical network paths; redundant uplinks are explicit.
large-isp-a --- large-firewall-a : Primary WAN [id: large-hq-wan-a]
large-isp-b --- large-firewall-b : Secondary WAN [id: large-hq-wan-b]
large-firewall-a --- large-firewall-b : HA heartbeat [id: large-firewall-ha]
large-firewall-a --- large-core-a : Primary LAN [id: large-edge-a-core-a]
large-firewall-a --- large-core-b : Redundant LAN [id: large-edge-a-core-b]
large-firewall-b --- large-core-a : Redundant LAN [id: large-edge-b-core-a]
large-firewall-b --- large-core-b : Primary LAN [id: large-edge-b-core-b]
large-core-a --- large-core-b : Core interconnect [id: large-core-interconnect]
large-core-a --- large-corporate-client : Corporate access [id: large-corporate-access]
large-core-b --- large-engineering-client : Engineering access [id: large-engineering-access]
large-core-a --- large-identity : Server LAN A [id: large-identity-lan-a]
large-core-b --- large-identity : Server LAN B [id: large-identity-lan-b]
large-core-a --- large-erp : Server LAN [id: large-erp-lan]
large-core-b --- large-erp-db : Data LAN [id: large-erp-db-lan]
large-core-b --- large-files : Storage LAN [id: large-files-lan]
large-isp-a --- large-east-router : East primary ISP [id: large-east-wan-a]
large-isp-b --- large-east-router : East backup ISP [id: large-east-wan-b]
large-isp-a --- large-west-router : West primary ISP [id: large-west-wan-a]
large-isp-b --- large-west-router : West backup ISP [id: large-west-wan-b]
large-east-router --- large-east-switch : Ethernet [id: large-east-uplink]
large-east-switch --- large-east-staff : Ethernet [id: large-east-access]
large-west-router --- large-west-switch : Ethernet [id: large-west-uplink]
large-west-switch --- large-west-staff : Ethernet [id: large-west-access]

%% Directed overlay sessions and application requests.
large-east-router --> large-firewall-a : IPsec / primary tunnel [id: large-east-vpn-primary]
large-east-router --> large-firewall-b : IPsec / standby tunnel [id: large-east-vpn-standby]
large-west-router --> large-firewall-a : IPsec / primary tunnel [id: large-west-vpn-primary]
large-west-router --> large-firewall-b : IPsec / standby tunnel [id: large-west-vpn-standby]
large-corporate-client --> large-identity : DNS / identity [id: large-corporate-identity]
large-engineering-client --> large-identity : DNS / identity [id: large-engineering-identity]
large-corporate-client --> large-erp : HTTPS [id: large-corporate-erp]
large-east-staff --> large-erp : HTTPS / over VPN [id: large-east-erp]
large-west-staff --> large-erp : HTTPS / over VPN [id: large-west-erp]
large-engineering-client --> large-files : SMB [id: large-engineering-files]
large-erp --> large-erp-db : SQL / TLS [id: large-erp-data]
large-isp-a --> large-prod-ingress : HTTPS / provider A [id: large-production-entry-a]
large-isp-b --> large-prod-ingress : HTTPS / provider B [id: large-production-entry-b]
large-prod-ingress --> large-app-a : HTTP / replica A [id: large-ingress-app-a]
large-prod-ingress --> large-app-b : HTTP / replica B [id: large-ingress-app-b]
large-app-a --> large-db-primary : SQL / TLS [id: large-app-a-data]
large-app-b --> large-db-primary : SQL / TLS [id: large-app-b-data]
large-db-primary --> large-db-standby : Streaming replication [id: large-database-replication]
large-db-primary --> large-backups : Encrypted snapshots [id: large-production-backup]
large-erp-db --> large-backups : Encrypted database backup [id: large-erp-offsite]
large-files --> large-backups : Encrypted file backup [id: large-files-offsite]
```

### Office building

A level for each floor, with its network, power and security as layers. Pick them bottom right.

[Open in the playground](https://marinerjs.com/playground/#text=fVTBbtswDL3nKwgBvVX9AB8GbOu6S5AZC9qeZUVuBCtWICk1gqH_PkqiY7nYdBIpPpGP5LPv7uBX32upoLtoc9DjWwMCjHpXBnrrQAl5hN5Y6-5h0uEIOngYVZisG-7hbCflQIwH8EpenA5XEB6MuCrnH6DVcoBwVCfobAj2BE6_HcPDJmdnP5294MuUnMGfDQBeBMxnO04W-51OhrFeOzUJY2L0ZrMnsiLCIz8ki3Fju-7KyWfb6FE04hJp7oPT5wWcO2Ht43OESHFSTsToAclxctkjOhSLqCA6o0JEDdr6AdiL9jogJLkRkSYBbJfnlZuEoj_O-aqfBl6_7mbM7ZZQq64a2C7IVYTQiUMNUHSGsI-FbRtHUXAtB8T5l4V-BTBzr0BKThXY3EdBcE9aKziWa_pEAUf1og_Kphwfm1l9qBwfSvEt8rHpg7jph76P_wqI4GsFCSmV93ipx6SQSfca2KvmTzoL4xxsll-22DadPuV3-Ch_B7PJ2mxURbXmTWuOhasAKjFjEtFZcZkbqjLyrqtkNQVawapeDZiKNtDaHzXUwrRc5F65d8Q4a0-fFymtW9b4HZ1iiT4_QxRZlCjGRvyJYaATcrjgar6lM60GjxiJB3tu99V1lNVpoLnUDKDC1B1Va2AX_5LmWh93ZEAPizr_iK5LFoFcLw_zLw&name=Office+building&renderer=)

```mariner-picture large
%% Office building: a level for each floor, with its network, power and security as layers. Pick them bottom right.
level "Ground floor" {
  router ob-router "Router"
  firewall ob-firewall "Firewall"
  switch ob-lobby-switch "Lobby switch"
  power-strip ob-lobby-power "PDU"
  camera ob-door-camera "Door camera"
  tablet ob-kiosk "Visitor kiosk"
  layer "Network" {
    ob-router --- ob-firewall : WAN
    ob-firewall --- ob-lobby-switch : LAN
    ob-lobby-switch --- ob-kiosk
    ob-lobby-switch --- ob-door-camera
  }
  layer "Power" {
    ob-lobby-power --> ob-router
    ob-lobby-power --> ob-firewall
    ob-lobby-power --> ob-lobby-switch
    ob-lobby-power --> ob-kiosk
  }
  layer "Security" {
    ob-door-camera --> ob-firewall : Video
  }
}

level "First floor" {
  switch ob-office-switch "Office switch"
  power-strip ob-office-power "PDU"
  access-point ob-wifi "Wi-Fi"
  laptop ob-laptop "Laptops"
  printer ob-printer "Printer"
  layer "Network" {
    ob-office-switch --- ob-wifi
    ob-office-switch --- ob-printer
    ob-wifi --- ob-laptop : Wi-Fi
  }
  layer "Power" {
    ob-office-power --> ob-office-switch
    ob-office-power --> ob-wifi : PoE
    ob-office-power --> ob-printer
  }
}

level "Server room" {
  switch ob-core-switch "Core switch"
  server ob-server "Server"
  nas ob-backup "Backups"
  ups ob-ups "UPS"
  layer "Network" {
    ob-core-switch --- ob-server
    ob-server --> ob-backup : Nightly
  }
  layer "Power" {
    ob-ups --> ob-core-switch
    ob-ups --> ob-server
    ob-ups --> ob-backup
  }
}
```

### Site-to-site VPN

An office and a hosted network joined by an encrypted tunnel.

[Open in the playground](https://marinerjs.com/playground/#text=jVVNi9swEL37VwyG3OL0gx6KD4VlKWxg2RoStoclB9lWbDVGMpaSkJb89-pjFEtOsu0ltjzvPY1m3iizGayYopkSmdRPeC1eciAcxHbLKqrfaiDQCqloDZyqoxh28EswrpflyQApr4ZTb8JqzzntFknViX0Nh55njCs6aBakS3xLk9-CUxvEHdIf9pnCW0k7ccwj4hwa0ufw6fMG_iQAcl8atZGd0bq5SIBZpBYIsGUDPZKuC8Hb4wXqw6kFa0yIM0sP1PXQOSgNPukUB9a0SsPyWBbT_LqxavLIVNWGCPziNd0yPvFNrXN8ZqnIdgvpyjxusk0BfMk-brASHemV6C0MX50CBlwFqo5R7napqdwFKFxeHd6x42zPyUAbJlwx0TTpU2SeO0X0WX9xWR_6ygbNM33o-45VRBnh1-LRdzgojNsKzYD7hWYYO4xI22EEhh1GdGQepBjzIONinulZRvXYEedpwqTvJaTFwA56YzB16QSpZdzU4FRXTdVqdDjQwav5CSMd6JU_R00UKYl081aXtpSXj1fZa-J12qapbrAtBl_TZSFphRN_y4rj4CbJbAZ-_GGvW8l3cg6qpdz8wPPDC-jGUqIHRLKaLpLo5siybDLCOeAYLVcFvLE6moAj4Zskxk8UTOtz23Sz85TvnP0vDZznHL7rE9g0pzrunJEMkrwUzuItDRfKKlJ29D0JP6m3NDAWilzVdHR2Dmjtn2FNMH6p6YifKNyp6RgdaxowvIixbw5-GCIFHXqXqj19h1mXjmjct9Y2c1ad2z80d48OxnKMN9aFeFmZVFQ7iH3TAlOLZOIbvy1OQQ5uDKbNd-G7Sd9jIzRko0my7FtQqaf1uljBBxBm_k3Rp8bRMEf3BvlfvjfNRcAQPNnVWufYDFRq-vp5FTfKXyybvw&name=Site-to-site+VPN&renderer=)

```mariner-picture large
%% Site-to-site VPN: an office and a hosted network joined by an encrypted tunnel.
cloud vpn-internet "Internet"
zone vpn-office "Office" [below: vpn-internet, gap: 12] {
  subnet vpn-office-edge "Office edge" {
    firewall vpn-office-fw "Office firewall"
    vpn vpn-office-vpn "Office VPN gateway" [right-of: vpn-office-fw, gap: 8]
    switch vpn-office-switch "Office switch" [below: vpn-office-fw, gap: 8]
  }
  subnet vpn-staff "Staff" [below: vpn-office-edge, gap: 10] {
    laptop vpn-laptop "Staff laptop"
    client vpn-desktop "Staff desktop" [right-of: vpn-laptop, gap: 8]
  }
}
region vpn-hosted "Hosted network" [right-of: vpn-office, gap: 14] {
  vpc vpn-vpc "Application VPC" {
    subnet vpn-hosted-edge "Hosted edge" {
      vpn vpn-hosted-vpn "Hosted VPN gateway"
      firewall vpn-hosted-fw "Hosted firewall" [right-of: vpn-hosted-vpn, gap: 8]
    }
    subnet vpn-apps "Private workloads" [below: vpn-hosted-edge, gap: 10] {
      server vpn-app "Internal app"
      database vpn-db "App database" [right-of: vpn-app, gap: 8]
    }
  }
}
tunnel vpn-tunnel "IPsec tunnel" [below: vpn-office, gap: 12]

%% Internet uplinks, then the LAN on each side.
vpn-internet --- vpn-office-fw : Office ISP [id: vpn-office-wan]
vpn-office-fw --- vpn-office-vpn : VPN LAN [id: vpn-office-vpn-lan]
vpn-office-fw --- vpn-office-switch : Ethernet [id: vpn-office-uplink]
vpn-office-switch --- vpn-laptop : Ethernet [id: vpn-laptop-cable]
vpn-office-switch --- vpn-desktop : Ethernet [id: vpn-desktop-cable]
vpn-internet --- vpn-hosted-fw : Hosted WAN [id: vpn-hosted-wan]
vpn-hosted-fw --- vpn-hosted-vpn : VPN LAN [id: vpn-hosted-vpn-lan]
vpn-hosted-vpn --- vpn-app : Private LAN [id: vpn-app-lan]
vpn-hosted-vpn --- vpn-db : Private LAN [id: vpn-db-lan]

%% The tunnel, and staff reaching the hosted app through it.
vpn-office-vpn --- vpn-tunnel : IPsec [id: vpn-office-tunnel]
vpn-hosted-vpn --- vpn-tunnel : IPsec [id: vpn-hosted-tunnel]
vpn-laptop --> vpn-app : HTTPS / over VPN [id: vpn-laptop-app]
vpn-desktop --> vpn-app : HTTPS / over VPN [id: vpn-desktop-app]
vpn-app --> vpn-db : Postgres / TLS [id: vpn-app-database]
```

### Data centre rack

Power, patching, switching, two servers and shared storage.

[Open in the playground](https://marinerjs.com/playground/#text=fZTBjpswEIbvPMUIKbd42-2p4lApUVu10ipCJas9rHIw2AFrqW0ZU7Sq-u4d20CAkFww8cw3_9jzk80GvlJLoeDSGg6GFm8JaNVxswVNbVEJWW6h6cTwajsFDTd_uGmASgZNRQ3HxSpDS_4QFbVqGbCCdFRCPK3d6lrItzhyGi7Br_Ev99zF8JrzWnVJT26hpDqBx08n-BsBnIXhHa1rFx3f46PSRJ1DnWE3xmzfN9FUcg_4nxCnfvG7M7WB7CU_n7BCOK-LhjdCIc7C3rxVX_sumY_kHkkjyspi08m09pRvdeNCbglX85xmS26tY8brmvi5cVZyf4scpV_w8QF26c9Z1wvhx4-uQqU50UbVgkrrklgexpfThkOlGrtsAwVmJ3-XqlblO5HUH8EtcTZzx3zKU_xfFG02kLr-vatshWdoaU0q9Rv5p93hIeo9RQiZ2SCBl90BXgUbvEOC0U5Rf4_XQNAZEMwZg0toHP8aNAQ9NJbvyeC6BJ59MyM3pIW4J0PmiqDf341osPVMdA3NR3S_juYeHYWu6d6vQlpuCiUlL-xYqU-bxlbLOfcl8A3naCS3k1NggNQ4JDrF8hvY_gpbb57dEGP3tNgNKXZPybkabyj42flyxDDiuJN38k7j2AtqhZJgDT2fRYH32QjGvbXdX9bE0F8uR_9xPKbZZW5tjmVIZa1ufDsuqc_37af4XZaGN_iRH5-y2W2x_ttdcuEEh-8ZMmdRIzul_I5H2ILIJNVNpSzk2HyrL9fV65Cwf_oP&name=Data+centre+rack&renderer=)

```mariner-picture large
%% Data centre rack: power, patching, switching, two servers and shared storage.
cloud dc-wan "Data centre uplink"
rack dc-rack "Rack A" [below: dc-wan, gap: 12] {
  firewall dc-firewall "Top-of-rack firewall"
  patch-panel dc-patch "Patch panel" [below: dc-firewall, gap: 8]
  switch dc-switch-a "Switch A" [below: dc-patch, gap: 8]
  switch dc-switch-b "Switch B" [right-of: dc-switch-a, gap: 8]
  ups dc-ups "Rack UPS" [right-of: dc-firewall, gap: 8]
  dell-poweredge dc-web "Web / API" [below: dc-switch-a, gap: 10]
  hpe-proliant dc-db "Database host" [right-of: dc-web, gap: 8]
  synology-nas dc-nas "Shared storage" [below: dc-web, gap: 8]
}

%% Power and the dual-homed LAN.
dc-wan --- dc-firewall : WAN [id: dc-wan-uplink]
dc-ups --- dc-firewall : Power [id: dc-ups-firewall]
dc-ups --- dc-switch-a : Power [id: dc-ups-switch-a]
dc-firewall --- dc-patch : Uplink [id: dc-firewall-patch]
dc-patch --- dc-switch-a : Patch A [id: dc-patch-switch-a]
dc-patch --- dc-switch-b : Patch B [id: dc-patch-switch-b]
dc-switch-a --- dc-switch-b : Switch interconnect [id: dc-switch-interconnect]
dc-switch-a --- dc-web : Ethernet A [id: dc-web-lan-a]
dc-switch-b --- dc-web : Ethernet B [id: dc-web-lan-b]
dc-switch-a --- dc-db : Ethernet A [id: dc-db-lan-a]
dc-switch-b --- dc-db : Ethernet B [id: dc-db-lan-b]
dc-switch-a --- dc-nas : Storage LAN [id: dc-nas-lan]

%% Application traffic inside the rack.
dc-wan --> dc-web : HTTPS [id: dc-public-https]
dc-web --> dc-db : Postgres / TLS [id: dc-web-database]
dc-web --> dc-nas : NFS / files [id: dc-web-files]
dc-db --> dc-nas : Snapshot backup [id: dc-database-backup]
```

## Web applications

### Web server

DNS, a TLS reverse proxy, the application and its database.

[Open in the playground](https://marinerjs.com/playground/#text=XZJPi9swEMXv_hSDIbe4TXdTCF4oBFrYQwlLE7qHxQfJ1sZiXUmV5M2mpd-9M_oTr3OyLL3faOY9LRbwKDg4YV-FreHrbr8EBofve7ACd5wAY_XbeQm-F8CMGWTLvNQKmOpAegcd84wzJz4U7aDHDk6uepVOem0dlD_Tqiw65eiIPuXDyLEM3VXCExeDPtXvsSUcmanh06op_mgl6KjXzkNJjdJqRmHFDNw08LcAeJZWnNgw0OllXd5TifxboizMRZq4KHdHqd7gI80-uyAz6ZZNg2y0i07REii3ky8zNFk3cdms0DhHJ7CpoxUOKSuPva_0c52qTti_go_ti_B0wFn7Mhr0cEfy4Qxp47oA2TTZUhSLBeQsMFjW9iFPUt1RDiAdpj5ojbWWoLTHv5bxAVN9n2dVVTNTa3jc7uBJduHOE1PNlfxLzjy8rIsSd6p4WQBIkLQxixq22GWrbTdD4lac5of4PQrnXXiYKkyjkiXd-Mtc9z0rfn84POwx6fX69lLfhDdZ9d4bF5qK4kRSypFDbLParCaOZHQeINLlqTkSOV-kPq9vby4U6qr8FqIFPHM54Rq-qdaejRddmGhyInFJ2fwH&name=Web+server&renderer=)

```mariner-picture large
%% Web server: DNS, a TLS reverse proxy, the application and its database.
cloud ws-visitors "Visitors"
dns ws-dns "Public DNS" [below: ws-visitors, gap: 10]
zone ws-host "Web host" [below: ws-dns, gap: 12] {
  firewall ws-firewall "Host firewall"
  proxy ws-proxy "Nginx / TLS" [below: ws-firewall, gap: 8]
  server ws-app "Application" [below: ws-proxy, gap: 8]
  database ws-db "Postgres" [right-of: ws-app, gap: 8]
}
bucket ws-backups "Nightly backups" [right-of: ws-host, gap: 12]

%% Visitors reach the host; DNS is a lookup, not a cable.
ws-visitors --- ws-firewall : WAN [id: ws-wan]
ws-visitors --> ws-dns : DNS [id: ws-dns-lookup]
ws-dns --> ws-proxy : A record [id: ws-dns-record]

%% Requests, then the nightly dump.
ws-visitors --> ws-proxy : HTTPS / 443 [id: ws-public-https]
ws-proxy --> ws-app : HTTP / 8080 [id: ws-proxy-app]
ws-app --> ws-db : Postgres / 5432 [id: ws-app-database]
ws-db --> ws-backups : Encrypted dump [id: ws-database-backup]
```

### Three-tier web

CDN, load balancer, two app servers, cache and a replicated database.

[Open in the playground](https://marinerjs.com/playground/#text=jVTLbtswELzrKxYEfLOStqdChwDOA0iAojVitz0EOpDURhKiSCxJxQiK_Hv5jiULSA82Be7M7Cw11GoF-0Yi5rpFCQdkBVxdf19DN9AKGO1oz1GuQR8GoEKAQvmCUq2BU94g0L4CChJF13KqsYKKasqowrOMd8NYgdb5aDgKyE-3nMNdr1H2qEnGq97W7UJMTwIPDLvhUCTSGmoqCvj8qcwk1u3g4OGJbOVQjVyb5wnRqEXalxL-ZgAvgtuCXchGeKdW4df2ijgAgBqZcWRRYmQGYNT96gsRBu5U8ngqFt8xILf7_XY3PTDi8G8zcXuAEwtR_si_N_A-eWrtT95CzEvKKZDfyGBDFqvMVy-NsmzrRufDY5GYQftruejRvkAg1_Z_wZ2ZYMGaz4I9fPdA7rFqVXQWE-GGk-0zla_meAela4kKws7cqBOaGp0qKW2ix46Vws5cKTQ4Hdr-2Mif_NiM8qdRKD-5axJ25nomRu_5yt6ybLWCm6r2V8FECgTVjTrLUvDzPI8pL8BHBS3-oa1iYHO7UWYBFQgmWQX8ML3bHh5R82bCGFyhdO3v8c-ISsdLuU730UbM2gqjTExdzE1FdQvIG62FOnJ0kRxNwdZKxxzQVAPO59NDzYUPbmCTWB3zmAUeO-Vdznm-n-8SB3HBK8AlL-EdxNcShX1MYTNK6hLjW0BK3Tnsv-1mDWNOT3v-lwCbCkROkIjBL2CnJdLntq8n7zsqRY38qLikF4NfwE3P5auwH3HVU6GaQatTNQ8v_wE&name=Three-tier+web&renderer=)

```mariner-picture large
%% Three-tier web: CDN, load balancer, two app servers, cache and a replicated database.
cloud tt-users "Users / Internet"
cdn tt-cdn "CDN" [below: tt-users, gap: 10]
region tt-region "Production" [below: tt-cdn, gap: 12] {
  vpc tt-vpc "Application VPC" {
    subnet tt-public "Public subnet" {
      load-balancer tt-lb "HTTPS load balancer"
    }
    subnet tt-app "Application subnet" [below: tt-public, gap: 10] {
      server tt-web-a "Web A"
      server tt-web-b "Web B" [right-of: tt-web-a, gap: 8]
    }
    subnet tt-data "Data subnet" [below: tt-app, gap: 10] {
      cache tt-cache "Redis"
      database tt-primary "Postgres primary" [right-of: tt-cache, gap: 8]
      database tt-standby "Postgres standby" [right-of: tt-primary, gap: 8]
    }
  }
  bucket tt-backups "Database backups" [right-of: tt-vpc, gap: 12]
}

%% Edge and VPC paths.
tt-users --- tt-cdn : HTTPS edge [id: tt-cdn-edge]
tt-cdn --- tt-lb : Origin fetch [id: tt-cdn-origin]

%% Requests, cache, replication and backups.
tt-users --> tt-cdn : HTTPS [id: tt-user-https]
tt-cdn --> tt-lb : HTTPS [id: tt-cdn-lb]
tt-lb --> tt-web-a : HTTP / replica A [id: tt-lb-web-a]
tt-lb --> tt-web-b : HTTP / replica B [id: tt-lb-web-b]
tt-web-a --> tt-cache : Redis [id: tt-web-a-cache]
tt-web-b --> tt-cache : Redis [id: tt-web-b-cache]
tt-web-a --> tt-primary : Postgres / TLS [id: tt-web-a-database]
tt-web-b --> tt-primary : Postgres / TLS [id: tt-web-b-database]
tt-primary --> tt-standby : Streaming replication [id: tt-database-replication]
tt-primary --> tt-backups : Encrypted snapshots [id: tt-database-backup]
```

### Microservices

An API gateway, three services, a queue, a cache and per-service data.

[Open in the playground](https://marinerjs.com/playground/#text=fVRNr9owELznV6wicSO8tqcqh0pPtFIrverRQntBHIyzJVaDncYOCFX899prOx8QesEmOzO7nl17NoOvgjdKY3MSHHUOTMLz6gscmMEzu8zBlA0ixPgcGPxpsUW34YyXaAkF1NhkAQIFM2yR8Eq1BRx1xiuB0mhIl36TJg0ehJIuVipthDxAug7c8CGF7R4rdc4HAnNbUp3D23c7-JsAnGrugm6JbA0_V8uUogC63Us0DoLFASFdtftKcHB_IgTiIR0qbtPB4VOCXemXV6022Dho9KIv-4i6HNXs0sSC3-y6fFxJw4T0Mq3VsRo_7BLtTadwqikI-OrWDgnbRhxKk6lfeScWMr7fTcnU7HL0jVj53SMpn2-sdb3xlOmLtMY_0-IGgEZhZEE_MXc20AA5jN-Ek-HJj0eonWbLtZ821mqt3dTERKOSw0T-r2I3lZB-tL-jKukgEyU6-J5pjN5mxd63SnehdAJK3hH21XetA0_0y-Lua74m1ySZzSDOqzQNXUKUsV_WgqrSC_hknei-GVb91qBkdQGjHJwygzCgzlIvksFFzLJsOPA5fN5sVmvYioIqqylxVhpT692Y92GK90TPRWR7cMZqQdwIDlw_8p7ZUQLGB6dY4QI8oPko8bz8IJfrRA7rby-2ys1Lf0YCZrE391w_czl8x0Joy9V--PSNAMGIHUocFvwot4eOk4_pI5eegNuHRx3tBblR6P0a0_2lyv0E6RIoCnXFOBa3GoQlDc8KEt1bkcPSHrs94rQKkTo06XTUR17U8fUxzLS9o5HXG_MP&name=Microservices&renderer=)

```mariner-picture large
%% Microservices: an API gateway, three services, a queue, a cache and per-service data.
cloud ms-clients "Clients"
region ms-hosting "Service hosting" [below: ms-clients, gap: 12] {
  vpc ms-vpc "Services VPC" {
    subnet ms-edge "Public edge" {
      gateway ms-gateway "API gateway"
    }
    cluster ms-services "Service mesh" [below: ms-edge, gap: 10] {
      container ms-users "User service"
      container ms-orders "Order service" [right-of: ms-users, gap: 8]
      container ms-payments "Payment service" [right-of: ms-orders, gap: 8]
    }
    subnet ms-async "Async and cache" [below: ms-services, gap: 10] {
      queue ms-queue "Order events"
      cache ms-cache "Session cache" [right-of: ms-queue, gap: 8]
    }
    subnet ms-data "Data" [below: ms-async, gap: 10] {
      database ms-user-db "Users database"
      database ms-order-db "Orders database" [right-of: ms-user-db, gap: 8]
    }
  }
}

%% Public entry, then service calls. Each service talks only to the data it owns.
ms-clients --- ms-gateway : HTTPS [id: ms-public-https]
ms-clients --> ms-gateway : HTTPS / API [id: ms-client-api]
ms-gateway --> ms-users : HTTP [id: ms-gateway-users]
ms-gateway --> ms-orders : HTTP [id: ms-gateway-orders]
ms-users --> ms-user-db : SQL / TLS [id: ms-users-database]
ms-users --> ms-cache : Redis / sessions [id: ms-users-cache]
ms-orders --> ms-order-db : SQL / TLS [id: ms-orders-database]
ms-orders --> ms-users : HTTP / customer [id: ms-orders-users]
ms-orders --> ms-queue : Publish order placed [id: ms-orders-queue]
ms-queue --> ms-payments : Consume order placed [id: ms-queue-payments]
ms-payments --> ms-order-db : SQL / payment status [id: ms-payments-database]
```

### Serverless API

CDN, gateway, functions, a queue and managed data. No servers.

[Open in the playground](https://marinerjs.com/playground/#text=dZNNb9swDIbv_hWEgdzi7OPoQ4GhC7Ye1mRLhh2KHGSLddx4UmbJDYph_30SKXmWs15iRXwfvqRELRaww_4Z-w6NgQ_buxJuP94voREWL-JlCY-Dqm2rlVmCgF8DDghCSfgplGhQghRWrOBeg6EsZpXVnR4kmK6ouxaVNZDf8iLPaqko4D65c8nhocJOX8qJ2jufS3j39pD12DhfHwur3JUHvE5RqSL2_gC_M4jV-2BcEhz-5E4S--L8QkL-zf_G7cRgPIyxtpS_9K1FyH_QZ5Khb5ujLfRjGU1ez6D7E_YuBX9fy0FGSRK-ERfiBSXgzaSDa9BfXCUMsbKC_MvkQv1-glPCBK-G-oTWx4Qx6G95Uz1h7Xas7l2ieeWymuB_smyxgLVsEM7CHpdgj6j-nUernnUtaOho1nxJIOraTegqmwxWURRxnEr4vN9vd4A-50Mr41wUfuOQBVUA4kiUsHE1tioBNG0dUp-buc9IkKQ4Wns2E5ub1GbGOJcQIyTqAkbDWMKdO4QTwhv4tN6PaJCS5n8sD-IE3m521zSpCCevwLohKOHrgP3LCPhwEQfiCggXXwI9HM3Xn6CsIJArm1rxa4l6iqdeCcLjXcJa8epJVzOW9glkRTwSflHjmYT_kSVtELErx-c9crWzJlmbtJnQ1Of3s-vKPTMr7GDm6NjwXw&name=Serverless+API&renderer=)

```mariner-picture large
%% Serverless API: CDN, gateway, functions, a queue and managed data. No servers.
cloud sl-clients "Clients"
cdn sl-cdn "CDN" [below: sl-clients, gap: 10]
region sl-region "API region" [below: sl-cdn, gap: 12] {
  gateway sl-gateway "API gateway"
  function sl-read "Read function" [below: sl-gateway, gap: 10]
  function sl-write "Write function" [right-of: sl-read, gap: 10]
  function sl-worker "Worker function" [right-of: sl-write, gap: 10]
  queue sl-queue "Work queue" [below: sl-write, gap: 10]
  database sl-db "Managed database" [below: sl-queue, gap: 10]
  bucket sl-assets "Object storage" [right-of: sl-db, gap: 10]
}

%% Edge path, then function invocations and data access.
sl-clients --- sl-cdn : HTTPS edge [id: sl-cdn-edge]
sl-cdn --- sl-gateway : Origin [id: sl-cdn-origin]
sl-clients --> sl-cdn : HTTPS [id: sl-client-https]
sl-cdn --> sl-gateway : HTTPS [id: sl-cdn-gateway]
sl-gateway --> sl-read : Invoke / GET [id: sl-gateway-read]
sl-gateway --> sl-write : Invoke / POST [id: sl-gateway-write]
sl-read --> sl-db : Query [id: sl-read-database]
sl-read --> sl-assets : Read object [id: sl-read-assets]
sl-write --> sl-db : Write [id: sl-write-database]
sl-write --> sl-queue : Enqueue job [id: sl-write-queue]
sl-queue --> sl-worker : Invoke worker [id: sl-queue-worker]
sl-worker --> sl-assets : Write object [id: sl-worker-assets]
sl-worker --> sl-db : Update status [id: sl-worker-database]
```

## Cloud providers

### AWS web application

CloudFront and WAF in front of ECS, RDS and S3.

[Open in the playground](https://marinerjs.com/playground/#text=jVRNb9swDL37VxACcqvadUWBwYcCWdpuA7oiaLL1UOQgy4rjzbUMS54xDPnvI2X5Q24G7KQPvkeKIvkWC1g-b6BVCYiqKnIpbK7LGFaFbtL7WpcWRJnC8_Ie8hL27kLv4W61OYOn240zbq7OI0l4EC1vjKoNsG-0sEi0hte6sYpfX5E1LdH2RBdwfcXgJVGFbuOBdwaZqGK4fLdzTOe0i4kImZbAxnchu86zg-V6H3vXnv6hYwspddNR-y1b1zptJKUI_i54xOjj8v0O_kQALgGVOULb75hqeKuM5ZfMgTrYr0oShha2HP8Svq9XPawD5qVVdaksz4RVrfhNrDxrgX3xBvAGNiGZJiELQqsmQd-YS7d2hiANdDZ8xRC5c9OKPSFoYVhUFhgLLVKeiEKUUtXu34okzOUBEfDRI-YVQKdjBaZ-SxHkikdgj8vtkObMD0ad-zme_AnsWCpp_gv9TNv31J90vzY22OxflDSEooVhc8MF3Iua3hf-kCqEsRhFHpRrSbdhd-52RYd5Lujw_3JJhRVjMu50IgtM8p8p1KlLIcWS0WSutbFZrQwLwh6HdjVuIIUxymLOGzy57TwBbOdxJGbkRMifTdWx_T58rfM4GeqBrmSNFv4qSpF1reav0JfffO1sgUMf5IRHJxWtsPJAuEJnxmvFM90FTnykwMkxOkbRYgG3j6hrq9tHp2sWa4vDCyrN1Hk0aBvnN72UxUSAlzzt1QMja3whCZADeCxJVwzLIhcmQOP97o3jDvx5u12PrgnAD9ZWxuEJ4tE0yXM0muneQcnuoTTNcyia6d5BSYM45yM0UJiBgrCBQjhPodGJYYtTQwKGol8NDESR2TEI5hmkAxjEt7yiZh2_B3EEcBwCeg69MQYSD6th0MueREKDiJ2r5VS3aJ7OYKi86w8qsW-o8_FlN-Ncx_Ck0jx8krPsZvDUfZafN5SO7cMmIFH0RJg3PD98fU0uQCc_lLRhxA40p_bjEsMnzL87BTQPmPNc5jHqeEYPfVW2zmUYjxCT2k5ZSympRO40re1ASQdGLw1Iaqx-xQKnYEpRmYOe5Nd_jIfv_gI&name=AWS+web+application&renderer=)

```mariner-picture large
%% AWS web application: CloudFront and WAF in front of ECS, RDS and S3.
cloud aw-users "Users"
aws-route-53 aw-dns "Route 53" [below: aw-users, gap: 10]
aws-cloudfront aw-cdn "CloudFront" [right-of: aw-dns, gap: 8]
aws-account aw-account "Production account" [below: aw-dns, gap: 12] {
  aws-region aw-region "eu-west-1" {
    aws-vpc aw-vpc "Application VPC" {
      aws-internet-gateway aw-igw "Internet gateway"
      aws-subnet aw-public "Public subnet" [below: aw-igw, gap: 8] {
        aws-waf aw-waf "WAF"
        aws-load-balancer aw-alb "Application Load Balancer" [right-of: aw-waf, gap: 8]
        aws-nat-gateway aw-nat "NAT gateway" [right-of: aw-alb, gap: 8]
      }
      aws-subnet aw-app "Private application subnet" [below: aw-public, gap: 10] {
        aws-ecs aw-ecs "ECS / Fargate"
        aws-elasticache aw-cache "ElastiCache" [right-of: aw-ecs, gap: 8]
      }
      aws-subnet aw-data "Private data subnet" [below: aw-app, gap: 10] {
        aws-rds aw-db "RDS Postgres"
      }
    }
    aws-s3 aw-assets "S3 assets" [right-of: aw-vpc, gap: 12]
    aws-s3 aw-backups "S3 backups" [below: aw-assets, gap: 10]
    aws-secrets-manager aw-secrets "Secrets Manager" [below: aw-backups, gap: 10]
    aws-cloudwatch aw-logs "CloudWatch" [below: aw-secrets, gap: 10]
  }
}

%% DNS, CDN and the VPC edge.
aw-users --> aw-dns : DNS [id: aw-dns-lookup]
aw-dns --> aw-cdn : Alias [id: aw-dns-cdn]
aw-users --> aw-cdn : HTTPS [id: aw-user-https]
aw-cdn --> aw-waf : HTTPS [id: aw-cdn-waf]
aw-waf --> aw-alb : HTTPS [id: aw-waf-alb]
aw-igw --- aw-alb : Public subnet [id: aw-igw-alb]
aw-alb --- aw-ecs : Target group [id: aw-alb-ecs]
aw-ecs --- aw-nat : Private egress [id: aw-ecs-nat]
aw-nat --- aw-igw : NAT to Internet [id: aw-nat-igw]

%% Application data, secrets, logs and backups.
aw-ecs --> aw-cache : Redis [id: aw-ecs-cache]
aw-ecs --> aw-db : Postgres / TLS [id: aw-ecs-database]
aw-ecs --> aw-assets : HTTPS / objects [id: aw-ecs-assets]
aw-ecs --> aw-secrets : Get secret [id: aw-ecs-secrets]
aw-ecs --> aw-logs : Logs / metrics [id: aw-ecs-logs]
aw-alb --> aw-logs : Access logs [id: aw-alb-logs]
aw-db --> aw-backups : Automated snapshots [id: aw-database-backup]
```

### Azure web application

Front Door and App Service, with SQL, Redis and Key Vault.

[Open in the playground](https://marinerjs.com/playground/#text=jVXLbtswELzrKxYCfDOTpqdChwJGnKZFHcOt01wCHyiJkYk4IktSNuzC_15ySeqVpOjFlMSZ2fd6MoHZqVEMDiwHKuWOF9RwUWfwRYnawFwIBbQuYSYlrJna84JN4cDNFtY_FlP4yUquEfCdHeGBNjtzkRQ70ZRAT6TRTGlIf7kjTagzRMpauyt3pN70fLlO4TFnO3HIWtYUKiozuPqwCbwn5w8p0Z-Tf4O0c9IqKF5tDRFPWdAPEp-igm5yXSguXXwOYt8hXSlRNgV-6t8PHOq0rj5u4E8C4AUV06JRBSOVEo10SFVBajNJpFVNERmxrDaKEo5pwWdIb_D4Nk97sH3NjIPgmc66gsDDkpmBV6jSpSlYi0I2mCDFyopBeksNO9Aj-O9pi454W3tSBYwlxceBC0EjHVFrXTmKO1ozy_XtuCJBsldYL3J-x2_rkR7aj773k2CDeyMH_ai079ogiYqxk8eRKN_NJ1LQYstif17jy5NtPOz2cVxW9L9jKqmxhZ-73zeCcRH_IxgptKlsz_3eoVTezo-Vy6n2Lq48yA7nODip-N6WwPZNKQWv0R_JvDdIDwCIgFcjlb8T57nXwNoIRSub-aIQjTdCtWbGlnLtryBcjeVdy3dj1pN8Zkeyd5sFUfiQtttmmEC0NPLSi7yImhu_O-JjSN-dfx0IoZWBzjk5J8lk4pYVrjtjW0I2ue1NcD14kbTrjpDPccFlCH_kZVwjZCfEcyPdRkJAwPptlsH1cnZ3M8DjzeaVeCR8vb9fdQYchGyNkRoZHhQYcaDHHL9Wwy3S3BwTQoYkO8_QTmBLttABNeKDTTduY3sB4u6Q4jAB7tdiBne0tm1SAi_tF26OLddNM4I2WIr-anCDNQXNCuVazRUoVJnX1cXIjh_uLPx39cXxZuyWdNhVmI0Fr58HlDA0SLLIWPzcccK8wiXcL7oMxDksw9yN7YVxiYm7hHwn8qGfHjIm-tHI4NZWyGdiQMLrMSfOQgYLUTlPX5hRvBiaC6C3Stzx55xWtY24T47F7gvY1IwDnTVGvFhoCTkt7Hh0AjFHxF9s_gI&name=Azure+web+application&renderer=)

```mariner-picture large
%% Azure web application: Front Door and App Service, with SQL, Redis and Key Vault.
cloud az-users "Users"
azure-dns az-dns "Azure DNS" [below: az-users, gap: 10]
azure-front-door az-front "Front Door" [right-of: az-dns, gap: 8]
azure-subscription az-sub "Production subscription" [below: az-dns, gap: 12] {
  azure-resource-group az-rg "web-prod" {
    azure-entra-id az-entra "Entra ID"
    azure-vnet az-vnet "Application VNet" [below: az-entra, gap: 10] {
      azure-subnet az-edge "Gateway subnet" {
        azure-app-gateway az-gateway "Application Gateway"
        azure-nsg az-nsg "Gateway NSG" [right-of: az-gateway, gap: 10]
      }
      azure-subnet az-apps "Application subnet" [below: az-edge, gap: 10] {
        azure-app-service az-app "App Service"
        azure-redis az-cache "Azure Cache for Redis" [right-of: az-app, gap: 10]
      }
      azure-subnet az-data "Data subnet" [below: az-apps, gap: 10] {
        azure-postgresql az-db "Azure Database for PostgreSQL"
        azure-private-endpoint az-pe "Database private endpoint" [right-of: az-db, gap: 10]
      }
    }
    azure-storage-account az-assets "Storage account" [right-of: az-vnet, gap: 12]
    azure-key-vault az-vault "Key Vault" [below: az-assets, gap: 10]
    azure-monitor az-monitor "Azure Monitor" [below: az-vault, gap: 10]
  }
}

%% DNS and the public edge.
az-users --> az-dns : DNS [id: az-dns-lookup]
az-dns --> az-front : CNAME [id: az-dns-front]
az-users --> az-front : HTTPS [id: az-user-https]
az-front --> az-gateway : HTTPS [id: az-front-gateway]
az-nsg --- az-gateway : NSG on subnet [id: az-nsg-gateway]
az-gateway --> az-app : HTTPS [id: az-gateway-app]
az-app --> az-entra : Managed identity [id: az-app-entra]

%% Application data, secrets and monitoring.
az-app --> az-cache : Redis [id: az-app-cache]
az-app --> az-pe : Private Link [id: az-app-private]
az-pe --> az-db : Postgres / TLS [id: az-private-database]
az-app --> az-assets : HTTPS / blobs [id: az-app-assets]
az-app --> az-vault : Get secret [id: az-app-vault]
az-app --> az-monitor : Logs / metrics [id: az-app-monitor]
az-gateway --> az-monitor : Diagnostics [id: az-gateway-monitor]
az-db --> az-assets : Automated backups [id: az-database-backup]
```

### Google Cloud application

Cloud CDN and Cloud Run, with Cloud SQL and Memorystore.

[Open in the playground](https://marinerjs.com/playground/#text=fVRNbxshEL37V4yQfPMmTU_VHiK5idRWsiM3dnuJfGBZvKbdhS2wiaIq_70MsB-so16Ml_fezBuYYbmEL0pVNYe7WnUl0LatBaNWKJnHrbv7B6CyjF-PnVzBi7Dn-L3_vvHoljdKvxqrNL9aMA9VLOsM1wbID1zIomJt5qGslAZhXEiIc_-wJ_BU8Fq95INyBRVtc7j5cJxoWSmRgAsZHDqtFtXZZuqUx8hR_CloW61-cWYR6_-SnVZlx7BWiHuJhTHGzccj_F0AjCaoduUiKfyJRtb4QSLxuWVIwIWsx2OFn7u7JI2PMFbqE4UItaJlVtCaSiZkhdy66FNtHAafe4wMmmBPUl8pLpH_sD7Mz6guJufb601XSO7FrhVS4wFKvE9DRONTG7rzV4ULGdqHTGjN2DX-Tik7cyCTXpp71th-iem3d6yX1FIg9_j7jmlX2H9dmz-1DzKctetxMuR6S_oATdLKm6fGcDv08z4Ac_-uG8aeipEMZ5rbrKHSCXxThR0Xa-__wDZAaRU-XXIYo61GSeEMxK6JX7217QAmAWPSi4iCNgjjQr6tt_OKLmVvi8VyiQO9Gt4OPxggJJy0khbUCay7aOxvCP3N9dVieC-y7LZ_HXKMA0-i7CfSDYX63bU41J4Qufga5LAGzZnSZSJw0PEiduB_PRx2Y3QkZGdrW-P5SInsMORzviMExNMDJwrcnM7ZHneAJzs8MnE25tS6wG1PRDjLsn6Yc9hp8UwtB15pbswgcTwkHP3RT4cWR2EFwyWJkksr7Ku_lbFLrsZct-Mg5vDIS5Em8chxRi-x3J0yFk3BNRw2-0SEJgpqLnRxZPr6r0EV-AqnGQNpLu1HxF06Y3gSYSNRRs5cip2cw57rZ8E4UMZUJ1OhY8xF_Qzl7uWtsMaGWy1YajWSZlc8lU4a3rV_ZaZ3PlWXxcUZrTurGnf1GIG5ERi1_fFmATj-Aw&name=Google+Cloud+application&renderer=)

```mariner-picture large
%% Google Cloud application: Cloud CDN and Cloud Run, with Cloud SQL and Memorystore.
cloud gc-users "Users"
gcp-cloud-dns gc-dns "Cloud DNS" [below: gc-users, gap: 10]
gcp-cloud-cdn gc-cdn "Cloud CDN" [right-of: gc-dns, gap: 8]
gcp-project gc-project "Production project" [below: gc-dns, gap: 12] {
  gcp-cloud-armor gc-armor "Cloud Armor"
  gcp-vpc gc-vpc "Application VPC" [below: gc-armor, gap: 10] {
    gcp-load-balancing gc-lb "Cloud Load Balancing"
    gcp-cloud-nat gc-nat "Cloud NAT" [right-of: gc-lb, gap: 10]
    gcp-subnet gc-app "Application subnet" [below: gc-lb, gap: 10] {
      gcp-cloud-run gc-run "Cloud Run"
      gcp-memorystore gc-cache "Memorystore" [right-of: gc-run, gap: 10]
    }
    gcp-subnet gc-data "Data subnet" [below: gc-app, gap: 10] {
      gcp-cloud-sql gc-db "Cloud SQL"
    }
  }
  gcp-cloud-storage gc-assets "Cloud Storage" [right-of: gc-vpc, gap: 12]
  gcp-secret-manager gc-secrets "Secret Manager" [below: gc-assets, gap: 10]
  gcp-cloud-monitoring gc-monitor "Cloud Monitoring" [below: gc-secrets, gap: 10]
  gcp-iam gc-iam "IAM" [right-of: gc-secrets, gap: 10]
}

%% DNS, CDN and Armor in front of the load balancer.
gc-users --> gc-dns : DNS [id: gc-dns-lookup]
gc-dns --> gc-cdn : A record [id: gc-dns-cdn]
gc-users --> gc-cdn : HTTPS [id: gc-user-https]
gc-cdn --> gc-armor : HTTPS [id: gc-cdn-armor]
gc-armor --> gc-lb : HTTPS [id: gc-armor-lb]
gc-lb --> gc-run : HTTPS [id: gc-lb-run]
gc-run --- gc-nat : Private egress [id: gc-run-nat]

%% Application data, secrets, identity and monitoring.
gc-run --> gc-cache : Redis [id: gc-run-cache]
gc-run --> gc-db : Postgres / TLS [id: gc-run-database]
gc-run --> gc-assets : HTTPS / objects [id: gc-run-assets]
gc-run --> gc-secrets : Access secret [id: gc-run-secrets]
gc-run --> gc-iam : Service account [id: gc-run-iam]
gc-run --> gc-monitor : Logs / metrics [id: gc-run-monitor]
gc-lb --> gc-monitor : Load balancer logs [id: gc-lb-monitor]
gc-db --> gc-assets : Automated backups [id: gc-database-backup]
```

## Containers and delivery

### Docker infrastructure

One host, public reverse proxy, private applications and data.

[Open in the playground](https://marinerjs.com/playground/#text=dVVNa9tAEL3rVwwC36LYjV0IChQMNSQQGtOY5mB8WMkra7G6q-6HP1ry3zur1cqSJR8SpNWbN_Nm3qxHI_gu0j2VMQhOIRdK30FpkoKlIOmBSkWhlOJ0xlPJDkRTIGWJX4lmgisgfAtbosl9kBbC4HNFFqUFo1wrCBcnTSUnBdQnYfDX5qlhiiFf-IxJ6RYYzyRRWppUG0lDWCe0EMf4ivIOdqSM4cvDBv4FABmT9EiKwqOa94q1-RwiVJJ072FWJ4ROeSW6l85H-nwTlw9AUYlt8TDKdwz1hK-MmxOM62bCojoOXYBJONUNrxQcUy9ti1WOskshsS3X6R1vLzm4YXiUewl_tgeFRaxe313qz4ECcHw4l2V_mICgo5D7fitsyQOlpHhMsMqmGUeaQPiB_5ov4S0oKRmE8-VLCwpryXa5jkQWtwjrvI-bm4Ks_S6CqrdbSqz2ASE2JiGqsWWJhthJatvkn3qKOFEefhCF-V2hcQoMvYwDrgxWfxhS5lP05dm_xCCoEZigcY0d2luWOefWJ0PEboP9jgSfQTAawTI_K5xy4cpCLZymmh2YPj9hr6rtq1uGGy2pd3EiDN8Syai6D64WO4qi3srF8DH_AWu2vcyP8E1wDWuF1tsTw0LneE2g5Ha0LTYy6E--31Qy5i2zSvrHYOXuBnL9AFFS6e6lgXq_dZcmhufVavmO2zKbTTtp3e0X5VqXqqneBbVYrNcdB1I8Th4nXQ4Lt5jbBHYDGoLpZDJEgJiGwCYcDu90nCadKAtra_d-jqGx9hi-zqYPHRaMivxSXBT4gBaft34Mv6oneBm_dZg8S41syOrJt6i8yy-DcSF-uG1WkWX2p6OO2fwH&name=Docker+infrastructure&renderer=)

```mariner-picture large
%% Docker: one host, public reverse proxy, private applications and data.
cloud docker-clients "External clients"
zone docker-site "Hosted infrastructure" [below: docker-clients, gap: 12] {
  firewall docker-firewall "Host firewall"
  rack docker-host "Docker host" [below: docker-firewall, gap: 10] {
    server docker-engine "Linux / Docker Engine"
    subnet docker-front "Published ports" [below: docker-engine, gap: 10] {
      proxy docker-proxy "Reverse proxy / TLS"
    }
    subnet docker-apps "Private application network" [below: docker-front, gap: 10] {
      container docker-web "Web container"
      container docker-api "API container" [right-of: docker-web, gap: 8]
    }
    subnet docker-data "Private data network" [below: docker-apps, gap: 10] {
      database docker-postgres "Postgres container"
      nas docker-volumes "Persistent host volumes" [right-of: docker-postgres, gap: 8]
    }
  }
  bucket docker-backups "Off-host backups" [right-of: docker-host, gap: 12]
}

%% Physical host connectivity; nested networks are Docker boundaries.
docker-clients --- docker-firewall : WAN [id: docker-wan]
docker-firewall --- docker-engine : Ethernet [id: docker-host-uplink]

%% Application requests and backup operations.
docker-clients --> docker-proxy : HTTPS / 443 [id: docker-public-https]
docker-proxy --> docker-web : HTTP / 8080 [id: docker-proxy-web]
docker-proxy --> docker-api : HTTP / 3000 [id: docker-proxy-api]
docker-web --> docker-api : HTTP [id: docker-web-api]
docker-api --> docker-postgres : Postgres / 5432 [id: docker-api-database]
docker-postgres --> docker-volumes : Volume I/O [id: docker-database-volume]
docker-engine --> docker-backups : HTTPS / volume backup [id: docker-offsite-backup]
```

### Kubernetes cluster

Representative Pods on two workers, not every replica.

[Open in the playground](https://marinerjs.com/playground/#text=jVbLbtswELzrKxYCfIvyKoq2OhSwgxQNmgYGnDaHwAdSYmzBiqSSlN2gyL93-RIpyXF8SEBJO8OdWe7Skwn8aCnjFZNMpMBZw5lglSSy2DKY17mAugK5q2FX8w3j4gSqWgLbMv6iossiI6dRVtZtDpvPIsnKAtEC4uu_EllJCfZNHHG2KpBLRYlCMoivylZgEKinGB4pK-tdGrKcwIo0KVxcLuFfBCBaimnqAJavkGDeUtwfimqFSYtYBwE8FZztSFnqwO4hvlYQ9xjryLImeUJJSaoM01DhlgriG7vI6kryuiwZxwx5sVrLpH5Ke9Q2y89L5HzFv8zKMkLMOvYmu-99xUrQQG5PsM0DTbOLBrNmTjKGMr61e5KmgHg6v4EzENma5S0mj2uvRMQWlBNJKBHMZCCzHGL1f6QUGUORRmYvPbV9kaG4eGFWgF_UiRnU1eTghJ4vff67QmZr4yuhHKsaP-gD1xHZwHHNdoy6_RHEKNgUxgXTxH0l-whRridURr5FGOy8zx9Oso2J00oS0mma9m1x7u3zxdd1XQupOO7qnMEUK7rBM1Uy6ZxR5pKiClwhxg_s4uGOhmtoRZ9B2UCMAY5hLJ8cI5x2wmdjEuvN6PCPtVOrfXaMduq1z_Zop-9rp177nrTVFu81haw50XMKe67Anq8k2Hf9jIYeBPWviNAh27psn1V_XS1UYzee0X6Juxxeo9comkzgV5UzXr7gSHM9BA2Ra3EahYM6SZL-oEzhYXoHj0VucyPVMuoFdAjTpym4Od7ibVBtPFTNtMS8tBQG4QjsgU7hWq71cAx2tY68C6eH4PQQXI3JFH6SCsvxrIy8DWXbSXWIwJUkhYUtdI_BVrpjUCWZNvrClOoe5OxPywRWgFS5G86JnuqQoc2jMn3tXVApfL-_ny_8do2-C5O1lI0w6bpQBw3npIF7tI1VMQYcBocExEHP3O2Po8j7jhH2dUIOE9Ex0Ww_UZAR6SjCGT0UoyNVhAfSo4HUA8PQEH7YAxUx8OAtosMehETUE3kP_AGc_75Cjrtviz6a2BAPpseD6RDcQfUvhRTubxeIu_zw6UvQ8vgpIRneZWKM6_rdDm9EX5xffjz38GfdjV33v0FBj6egy_8&name=Kubernetes+cluster&renderer=)

```mariner-picture large
%% Kubernetes: representative Pods on two workers, not every replica.
cloud k8s-clients "External clients"
region k8s-site "Cluster site" [below: k8s-clients, gap: 12] {
  subnet k8s-edge "Public ingress" {
    firewall k8s-firewall "Edge firewall"
    load-balancer k8s-ingress "Ingress controller" [right-of: k8s-firewall, gap: 8]
  }
  cluster k8s-cluster "Kubernetes cluster" [below: k8s-edge, gap: 12] {
    subnet k8s-control "Control plane" {
      server k8s-api "API / scheduler / controllers"
      database k8s-etcd "etcd" [right-of: k8s-api, gap: 8]
    }
    subnet k8s-services "Service network" [below: k8s-control, gap: 10] {
      switch k8s-fabric "Worker network"
      load-balancer k8s-web-service "Web Service" [right-of: k8s-fabric, gap: 8]
      load-balancer k8s-api-service "API Service" [right-of: k8s-web-service, gap: 8]
    }
    rack k8s-worker-a "Worker A" [below: k8s-services, gap: 10] {
      server k8s-host-a "Node A / kubelet"
      container k8s-web-a "Web Pod A" [below: k8s-host-a, gap: 8]
      container k8s-api-a "API Pod A" [right-of: k8s-web-a, gap: 8]
    }
    rack k8s-worker-b "Worker B" [right-of: k8s-worker-a, gap: 12] {
      server k8s-host-b "Node B / kubelet"
      container k8s-web-b "Web Pod B" [below: k8s-host-b, gap: 8]
      container k8s-api-b "API Pod B" [right-of: k8s-web-b, gap: 8]
    }
    subnet k8s-storage "Persistent storage" [below: k8s-worker-a, gap: 10] {
      nas k8s-volumes "CSI / persistent volumes"
    }
  }
}

%% Underlying network paths.
k8s-clients --- k8s-firewall : WAN [id: k8s-wan]
k8s-firewall --- k8s-fabric : Cluster uplink [id: k8s-edge-uplink]
k8s-fabric --- k8s-host-a : Ethernet [id: k8s-worker-a-uplink]
k8s-fabric --- k8s-host-b : Ethernet [id: k8s-worker-b-uplink]
k8s-fabric --- k8s-api : Management LAN [id: k8s-control-uplink]
k8s-fabric --- k8s-volumes : Storage LAN [id: k8s-storage-uplink]

%% Application requests and control-plane calls.
k8s-clients --> k8s-ingress : HTTPS [id: k8s-public-https]
k8s-ingress --> k8s-web-service : HTTP [id: k8s-ingress-web]
k8s-web-service --> k8s-web-a : HTTP / replica A [id: k8s-web-replica-a]
k8s-web-service --> k8s-web-b : HTTP / replica B [id: k8s-web-replica-b]
k8s-web-a --> k8s-api-service : HTTP [id: k8s-web-a-api]
k8s-web-b --> k8s-api-service : HTTP [id: k8s-web-b-api]
k8s-api-service --> k8s-api-a : HTTP / replica A [id: k8s-api-replica-a]
k8s-api-service --> k8s-api-b : HTTP / replica B [id: k8s-api-replica-b]
k8s-api-a --> k8s-volumes : PVC / NFS [id: k8s-api-a-volume]
k8s-api-b --> k8s-volumes : PVC / NFS [id: k8s-api-b-volume]
k8s-api --> k8s-etcd : TLS / 2379 [id: k8s-etcd-access]
k8s-api --> k8s-host-a : kubelet / 10250 [id: k8s-manage-worker-a]
k8s-api --> k8s-host-b : kubelet / 10250 [id: k8s-manage-worker-b]
```

### CI/CD pipeline

Commit, build, registry, staging, then production.

[Open in the playground](https://marinerjs.com/playground/#text=dVPBitswEL37KwZDbvZuW3ooPhSWBNqFpaQk0MOSg2xpbRFFUi15l23pv3csW7LlOIfNyjPvvZl5Gm02sH283-5Ac80El6yASl0u3GZQdlzQDFpWc2Pb9wyMJTWXdQa2YRJ0q2hXWa7kXSKItkpDRXPKXplQmrWQ7vwxTQxrXzGE-ZpbSL9xm8Jzy-vG5uqliHgZ1EQX8PHTacaqOKTbR2g7KVFuQa37ZgOp7Kozs33cN45UJS3B2dowDGqUWO-tGNQ9_8Mp-aMk64PjsJAehkPEiErC3wRAKELzkggiq6Hlns9yUQYBwL-WGZMiugoNBSTReoLiR1TPi836BKDEkpIYNgHorJrPLt0K1UatL6fkXxh6ulNI9-G8JuH2YGjm8w0HejFnwKR00wOHdRbMwEsXRsGbJrg8jQvessEXnLuQbDZwbFi_2Rdl8T-xDXADBAz73TGcC9QLrhCejTUZSGX7XENaRuHp4cddEj2APP_qN76A_ld3poFnTocG8OOUjPkRimtewC9WNkqdA_Bt-HZYBIzQsNwF7HtZfsFrjcRzF1rQpl0rYMe0UO_-VQcudWF_yY4fiq2o7DshFtWHtMaEY4eXsML-fjzuF7zGWj3j9biIiBdcwOHn04LmL_q0egmhh6HkAe6halh1vpreRaPhJ_PCkuLUfkWmTQveD6lV4-YK1765bLDNP59ramSaiwfPAmrOunJsiHrD_gM&name=CI%2FCD+pipeline&renderer=)

```mariner-picture large
%% CI/CD pipeline: commit, build, registry, staging, then production.
laptop cd-developer "Developer"
server cd-git "Git" [right-of: cd-developer, gap: 12]
server cd-ci "CI runner" [right-of: cd-git, gap: 12]
bucket cd-registry "Container registry" [below: cd-ci, gap: 10]
zone cd-staging "Staging" [below: cd-git, gap: 12] {
  load-balancer cd-stage-lb "Staging ingress"
  container cd-stage-app "Staging app" [below: cd-stage-lb, gap: 10]
  database cd-stage-db "Staging database" [right-of: cd-stage-app, gap: 8]
}
zone cd-production "Production" [right-of: cd-staging, gap: 14] {
  load-balancer cd-prod-lb "Production ingress"
  container cd-prod-app "Production app" [below: cd-prod-lb, gap: 10]
  database cd-prod-db "Production database" [right-of: cd-prod-app, gap: 8]
}

%% The promote path is a sequence of requests, not a shared LAN.
cd-developer --> cd-git : git push [id: cd-push]
cd-git --> cd-ci : Webhook [id: cd-webhook]
cd-ci --> cd-registry : Push image [id: cd-push-image]
cd-ci --> cd-stage-app : Deploy staging [id: cd-deploy-staging]
cd-registry --> cd-stage-app : Pull image [id: cd-stage-pull]
cd-stage-lb --> cd-stage-app : HTTP [id: cd-stage-http]
cd-stage-app --> cd-stage-db : SQL [id: cd-stage-database]
cd-developer --> cd-stage-lb : HTTPS / check staging [id: cd-check-staging]
cd-ci --> cd-prod-app : Promote production [id: cd-promote]
cd-registry --> cd-prod-app : Pull image [id: cd-prod-pull]
cd-prod-lb --> cd-prod-app : HTTP [id: cd-prod-http]
cd-prod-app --> cd-prod-db : SQL [id: cd-prod-database]
```

## Software and code

### LAMP stack

Linux holding Apache, PHP and MySQL, with what runs in each.

[Open in the playground](https://marinerjs.com/playground/#text=dVPBjpswEL3zFSNLe4kC2q5yqDhU2lba3UqJSpVtL2kOBhxw17EpNsmuqv33jm0IEOgBPHjeGz-_GW5uYH2_SUAbmr3EsOayeYVSiZzLAu4rmpVsCclTAlTmsHnbfl8v4cxNCeeSGqgbqYFLYIiLgkxwJg0IHZ645kbVGsjPNiJBkzbSNDZbKm2A_PDfd6vodkVglzKhzvGQvISCVjF8uNvD3wCAOjEW0EbEyyMuC3DitWmo8NURpUtVtUfZMGKv9FgJFmXqSGYJqVBFS7DhiAC7mhelCdUhHtVuNX7cu4qZkgdehAcunM6TRaAHeB2mQyZpKlh-Xepy6rDUOz5VWdm8XQg2IHxINiObaNscb9Jq39pAq0rwjBquZKcUyGKxxXWx-CWxR9kLGAWaMTDoYqZytHCnKiZ1DMTi_J6_0lnVeVUzrTutQD7je86QsRcaxeUNXjj8rVILwULMTsQ3uwI7Ui70nBnXPhzf9B9hkz4gbghHTqBFExtyamhKNbt0K0_9HJBJ2nXAptP_XAyT_Sw6Ve9BMJzyMPw0nrgYnp6fky3seN5XcfD9HLGfvGuiywyIfqLCaMrzs9dgqy5kv-WIvbSBVmQ9UG2-PH4dC8W_2pH68gOdMySH60iu8NAQdDYGbNn4DGzl5YyRDRO42-3g7RBN6teM5hrabMf0n477Dw&name=LAMP+stack&renderer=)

```mariner-picture large
%% LAMP stack: Linux holding Apache, PHP and MySQL, with what runs in each.
client ls-visitors "Visitors"
ubuntu ls-host "Ubuntu 24.04" [below: ls-visitors, gap: 12] {
  apache ls-apache "Apache" {
    virtual-host ls-shop-host "shop.example.com"
    virtual-host ls-blog-host "blog.example.com" [right-of: ls-shop-host, gap: 8]
    config-file ls-vhosts "sites-enabled" [right-of: ls-blog-host, gap: 8]
  }
  php ls-php "PHP-FPM" [below: ls-apache, gap: 14] {
    application ls-shop "**Shop**\nclick to see the code" [opens: "Shop code"]
    wordpress ls-blog "Blog" [right-of: ls-shop, gap: 8]
    scheduled-job ls-orders "Order emails" [right-of: ls-blog, gap: 8]
  }
  mysql ls-mysql "MySQL" [below: ls-php, gap: 14] {
    database ls-shop-db "shop"
    database ls-blog-db "blog" [right-of: ls-shop-db, gap: 12]
  }
}

ls-visitors --> ls-shop-host : HTTPS [id: ls-shop-visit]
ls-visitors --> ls-blog-host : HTTPS [id: ls-blog-visit]
ls-vhosts -.-> ls-blog-host : configures [id: ls-config]
ls-shop-host --> ls-shop : FastCGI [id: ls-shop-run]
ls-blog-host --> ls-blog : FastCGI [id: ls-blog-run]
ls-shop --> ls-shop-db : SQL [id: ls-shop-sql]
ls-blog --> ls-blog-db : SQL [id: ls-blog-sql]
ls-orders --> ls-shop-db : reads orders [id: ls-orders-sql]
```

### Shop code

The PHP application behind the LAMP stack's shop.

[Open in the playground](https://marinerjs.com/playground/#text=fVXfa9swEH7PX3GYhm2hDgxGHzwYhK3QwUpDUvrSmqHYl1rUljRJyRZG__edfsR2HHcvlmR99-nuvtNpOoV1JRUUssQMbIWwvFkCU6rmBbNcCthgxUXpt34sbpdgLCte3hkwZDafTKdw_ceiKA0wQvFG1digsAYqtkdgUMm6lr-hQlZ-Btz7LaYRSmYqLOcTValUsAaNYgWCKdLKWgXJQqmnG5ol8HcC4EBsY6xmhU2LmhnjkIUUVhM9aki-tvNgEWwatJUsHVaTiw4XxvcfEsK8RuaWUGraM5DcubHP-Kj5c2VTuc1Oz72EZ6Yy-PgpHz3UWEmRJn4IRwaE0lKhtofgmJKQXISjhyd5y3jIVe5dfj3PWCkbxkXI2Tc_J54NUtqzY0KPjl7lbT5Po45B95PX95JbbCgxF35MRkK10rIaEj9QqIM4vFk_juiCFFRNwjrInllIHhb3P1eL--uhvac9zUNgQLFrQqKY3R2VW_vFkMOH2QkWCbiwqLcxkUGElCkemVYkjuEkwuFcGXdGj25EFy62mgVZvrsp1e-usDuNJ_IE9f4nUHMwvyi3t264i3UyWm7uxiXu-1axqdLVGn3PwiGj0fy6C-stawqqjGlZ-sWQw7t5luCaG2oPVGCEQIqUAlnTHVxhgVzZIUc45iSt_V4UEl-8QDKbrXbCgBSz2ZPo-hLx1bht6U5K_xIoEcJkkPTw-WTSXfw0_TLoKxlg7G6PvPSUcX0J9E1dV6OuqTkTzzXmk1asdB6oehWV9Zvjka379SZhaCLRtXDNMihYXXcsfhX2zk1i5xu3CZveyDeidMxtatitmUOl9qCCb8GdaBR6RAaaYjA9A1qFvXMTd-nHDWgnb5U5wuMtz-ht6fA0jxshdncJIt6VewY7gx3aLdz_HjZKFSucFG94TyG_8ugIOOJDMWfuZdMlbA6dQ-5H1MHVanTGv2sEQL3v-ROW-T8&name=Shop+code&renderer=)

```mariner-picture large
%% Shop code: the PHP application behind the LAMP stack's shop.
%% Extends and implements have a hollow head; events are dashed.
php-namespace sc-http "App\Http" {
  php-abstract-class sc-controller "Controller" {
    php-method sc-render "render()"
  }
  php-class sc-orders "OrderController" [right-of: sc-controller, gap: 14] {
    php-method sc-store "store()"
    php-property sc-repo "$orders" [right-of: sc-store, gap: 6]
  }
}
php-namespace sc-domain "App\Domain" [below: sc-http, gap: 16] {
  php-class sc-order "Order" {
    php-property sc-items "$items"
    php-method sc-total "total()" [right-of: sc-items, gap: 6]
    php-constant sc-vat "VAT_RATE" [right-of: sc-total, gap: 6]
  }
  php-enum sc-status "OrderStatus" [right-of: sc-order, gap: 14]
  php-interface sc-orders-api "OrderRepository" [right-of: sc-status, gap: 14]
}
php-namespace sc-infra "App\Infrastructure" [below: sc-domain, gap: 16] {
  php-class sc-mysql "MysqlOrders" {
    php-method sc-save "save()"
    php-property sc-pdo "$pdo" [right-of: sc-save, gap: 6]
  }
  php-event sc-placed "OrderPlaced" [right-of: sc-mysql, gap: 14]
  php-listener sc-email "SendReceipt" [right-of: sc-placed, gap: 14]
}
application sc-stack "**Runs on**\nLAMP stack" [left-of: sc-http, gap: 16, opens: "LAMP stack"]

sc-orders --> sc-controller : extends [id: sc-extends, end-head: triangle]
sc-mysql -.-> sc-orders-api : implements [id: sc-implements, end-head: triangle]
sc-store --> sc-total : calls [id: sc-calls-total]
sc-store --> sc-render : calls [id: sc-calls-render]
sc-repo --> sc-orders-api : is a [id: sc-repo-type]
sc-total --> sc-items : reads [id: sc-reads-items]
sc-total --> sc-vat : reads [id: sc-reads-vat]
sc-order --> sc-status : has [id: sc-has-status]
sc-save --> sc-pdo : uses [id: sc-uses-pdo]
sc-save -.-> sc-placed : emits [id: sc-emits]
sc-placed -.-> sc-email : heard by [id: sc-heard]
sc-stack --> sc-http : serves [id: sc-serves]
```
