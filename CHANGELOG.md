# Change Log

All notable changes to the "jupytag" extension will be documented in this file.

Check [Keep a Changelog](http://keepachangelog.com/) for recommendations on how to structure this file.

## [0.0.1] - 2026-03-21

- Initial release
- Add custom tags to Jupyter notebook cells via keyboard shortcuts
- Configure tags via `jupytag.tags` setting (strings or objects with `id`, `tag`, `label`)
- Commands registered dynamically on activation for all configured tags
- Works with nbconvert tags (`skip`, `remove_cell`, `remove_input`, `remove_output`)