# 40C3 Model Citizens — prompt (pure) + syntax colours. Palette: design-assets/40C3_sRGB_Palette.gpl
status is-interactive; or return

# pure prompt
set -g pure_color_primary 75B54B     # current directory
set -g pure_color_success A6D883     # ❯ after a successful command
set -g pure_color_danger EB6F83      # ❯ / exit status after a failure
set -g pure_color_warning FAB93E     # command duration, git dirty
set -g pure_color_info 13AEA3
set -g pure_color_mute 7EAE83        # git branch, user@host, separators
set -g pure_color_light DFEED5
set -g pure_color_dark 031202
set -g pure_color_normal DFEED5
set -g pure_symbol_prompt ❯

# fish syntax highlighting
set -g fish_color_normal DFEED5
set -g fish_color_command 75B54B
set -g fish_color_keyword 13AEA3
set -g fish_color_quote FAB93E
set -g fish_color_redirection B78FBF
set -g fish_color_end 999FCD
set -g fish_color_error EB6F83
set -g fish_color_param DFEED5
set -g fish_color_option A6D883
set -g fish_color_comment 7EAE83 --italics
set -g fish_color_operator 13AEA3
set -g fish_color_escape F28931
set -g fish_color_autosuggestion 5E7F52
set -g fish_color_valid_path --underline
set -g fish_color_selection --background=3B5831
set -g fish_color_search_match --background=3B5831
set -g fish_color_cancel EB6F83 --reverse
set -g fish_color_cwd 75B54B
set -g fish_color_user A6D883
set -g fish_color_host 13AEA3

# completion pager
set -g fish_pager_color_prefix 75B54B --bold
set -g fish_pager_color_completion DFEED5
set -g fish_pager_color_description 7EAE83
set -g fish_pager_color_progress 031202 --background=75B54B
set -g fish_pager_color_selected_background --background=3B5831
