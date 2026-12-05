---
layout: layout.njk
title: Writings
description: Everything I write — blog posts, publications, talks, technical write-ups, and the occasional late-night thought.
---

## ✍️ Writings

<div class="writing-filters" role="group" aria-label="Filter writings">
  <button type="button" class="is-active" data-filter="all" aria-pressed="true">All</button>
  <button type="button" data-filter="blog" aria-pressed="false">Blogs</button>
  <button type="button" data-filter="publication" aria-pressed="false">Publications</button>
  <button type="button" data-filter="talk" aria-pressed="false">Talks</button>
  <button type="button" data-filter="writeup" aria-pressed="false">Write-ups</button>
</div>

<div class="writing-list">
{% for item in collections.writings %}
{% assign type = item | writingType %}
<div class="writing-item" data-type="{{ type }}">
  <p class="writing-meta"><span class="writing-type">{{ type | writingLabel }}</span> · {{ item | writingDate | date: "%b %Y" }}</p>
  <h3><a href="{{ item.url }}">{{ item.data.title }}</a></h3>
  {% if item.data.summary %}<p>{{ item.data.summary }}</p>{% endif %}
</div>
{% endfor %}
</div>
