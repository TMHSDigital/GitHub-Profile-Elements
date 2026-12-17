#### Contribution snake
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/YOUR_HANDLE/YOUR_HANDLE/output/github-contribution-grid-snake-dark.svg">
  <img alt="A snake eating the squares of my contribution graph" src="https://raw.githubusercontent.com/YOUR_HANDLE/YOUR_HANDLE/output/github-contribution-grid-snake.svg">
</picture>

<details>
<summary>The workflow that draws it</summary>

Save this as `.github/workflows/snake.yml` in your profile repository. It redraws the snake every night into a branch called `output`, which the image above reads from.

```yaml
name: snake
on:
  schedule:
    - cron: '0 3 * * *'
  workflow_dispatch:
permissions:
  contents: write
jobs:
  draw:
    runs-on: ubuntu-latest
    steps:
      - uses: Platane/snk@v3
        with:
          github_user_name: ${{ github.repository_owner }}
          outputs: |
            dist/github-contribution-grid-snake.svg
            dist/github-contribution-grid-snake-dark.svg?palette=github-dark
      - uses: crazy-max/ghaction-github-pages@v4
        with:
          target_branch: output
          build_dir: dist
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

</details>
