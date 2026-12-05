---
layout: layout.njk
title: Open Source
description: Open source contributions by Ajith Kumar P M to Astro, commitlint, and data-slot.
---

## Open Source Contributions

A list of my external open source contributions

<div class="contribution-list">
{% for contribution in contributions %}
{% assign repoStars = github.repos[contribution.repository] %}
<article class="contribution">
  <p class="contribution-meta">
    <span class="writing-type">Contribution</span> ·
    <a href="https://github.com/{{ contribution.repository }}">{{ contribution.repository }}</a>
    {% if repoStars %} · <span class="repo-stars">{{ repoStars | compactNumber }} stars</span>{% endif %}
  </p>
  <h3>{% if contribution.writeupUrl %}<a href="{{ contribution.writeupUrl }}">{{ contribution.title }}</a>{% else %}{{ contribution.title }}{% endif %}</h3>
  {% if contribution.labels %}
  <p class="contribution-labels">
    {% for label in contribution.labels %}<span>{{ label }}</span>{% endfor %}
  </p>
  {% endif %}
  <p>{{ contribution.description }}</p>
  <p>{{ contribution.details }}</p>
  <p class="contribution-links">
    <a href="{{ contribution.prUrl }}">View the pull request →</a>{% if contribution.writeupUrl %} ·
    <a href="{{ contribution.writeupUrl }}">Read the technical write-up →</a>{% endif %}
  </p>
</article>
{% endfor %}
</div>
