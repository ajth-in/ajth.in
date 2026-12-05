---
layout: layout.njk
title: Talks
description: Conference and meetup talks by Ajith Kumar P M on LLMs, state machines, and software engineering.
---

## 🎤 Talks

{% for talk in collections.talks %}

### [{{ talk.data.title }}]({{ talk.url }})

<strong><em>{{ talk.data.venue }} — {{ talk.data.location }} — {{ talk.data.talkDate }}</em></strong>

> {{ talk.data.summary }}
{% if talk.data.videoUrl %}
> [Watch on YouTube]({{ talk.data.videoUrl }})
{% endif %}
{% if talk.data.articleUrl %}
> [Read the text version →]({{ talk.data.articleUrl }})
{% endif %}

{% if not forloop.last %}
---
{% endif %}
{% endfor %}
