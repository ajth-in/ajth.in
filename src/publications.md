---
layout: layout.njk
title: Publications
description: Peer-reviewed research by Ajith Kumar P M on container security, eBPF, and application-layer DDoS detection.
---

## 📄 Publications

{% for pub in collections.publication %}

### [{{ pub.data.title }}]({{ pub.url }})

**{{ pub.data.authors }}**

_{{ pub.data.venue }}, {{ pub.data.year }}_ · [IEEE Xplore]({{ pub.data.paperUrl }}) · [DOI](https://doi.org/{{ pub.data.doi }}) · [Code]({{ pub.data.codeUrl }})

> {{ pub.data.summary }}

**Key results:** {{ pub.data.results }}

[Read the full breakdown →]({{ pub.url }})

{% endfor %}

---
