---
layout: layout.njk
title: Technical Write-ups
description: Detailed engineering write-ups by Ajith Kumar P M on open source bug fixes in Astro and commitlint.
---

## Technical Write-ups

Notes on the bugs, debugging, and fixes behind my open source contributions.

<div class="writeup-list">
{% for item in collections.writeups %}
<article class="writeup-item">
  <p class="writeup-meta">
    <span class="writing-type">Write-up</span> ·
    <a href="https://github.com/{{ item.data.repository }}">{{ item.data.repository }}</a> ·
    {{ item.data.date | date: "%b %Y" }}
  </p>
  <h3><a href="{{ item.url }}">{{ item.data.title }}</a></h3>
  <p>{{ item.data.summary }}</p>
  <p class="writeup-links">
    <a href="{{ item.data.prUrl }}">View the pull request →</a> ·
    <a href="{{ item.url }}">Read the write-up →</a>
  </p>
</article>
{% endfor %}
</div>
