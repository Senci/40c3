-- 40C3 Model Citizens: tokyonight (already in LazyVim, covers every plugin) with the 40C3 palette swapped in.
return {
  {
    "folke/tokyonight.nvim",
    opts = {
      style = "night",
      on_colors = function(c)
        local U = require("tokyonight.util")
        U.bg, U.fg = "#031202", "#DFEED5"
        local p = {
          bg = "#031202", bg_dark = "#0A1F09", bg_dark1 = "#061805", bg_highlight = "#12300F",
          fg = "#DFEED5", fg_dark = "#B9CFAE", fg_gutter = "#3B5831", dark3 = "#3B5831", dark5 = "#5E7F52",
          comment = "#7EAE83", terminal_black = "#3B5831",
          blue = "#75B54B", blue0 = "#2A4A22", blue1 = "#13AEA3", blue2 = "#13AEA3", blue5 = "#4FD1C5",
          blue6 = "#A6D883", blue7 = "#1F3A1A", cyan = "#13AEA3", teal = "#4FD1C5",
          green = "#A6D883", green1 = "#4FD1C5", green2 = "#75B54B",
          magenta = "#B78FBF", magenta2 = "#EB5D9D", purple = "#999FCD",
          orange = "#F28931", yellow = "#FAB93E", red = "#EB6F83", red1 = "#EB6F83",
        }
        for k, v in pairs(p) do c[k] = v end
        c.black = "#020C01"
        c.border, c.border_highlight = "#3B5831", "#75B54B"
        c.bg_popup, c.bg_statusline, c.bg_sidebar, c.bg_float = p.bg_dark, p.bg_dark, p.bg_dark, p.bg_dark
        c.bg_visual, c.bg_search = "#2A4A22", "#3B5831"
        c.fg_sidebar, c.fg_float = p.fg_dark, p.fg
        c.error, c.warning, c.info, c.hint, c.todo = p.red, p.yellow, p.cyan, p.teal, p.blue
        c.diff = { add = "#16300F", delete = "#3A1820", change = "#0F2A26", text = "#1D4A40" }
        c.git = { add = p.blue, change = p.yellow, delete = p.red, ignore = p.dark3 }
        c.rainbow = { p.blue, p.yellow, p.cyan, p.green, p.magenta, p.purple, p.orange, p.red }
        c.terminal = {
          black = "#3B5831", black_bright = "#7EAE83", red = "#EB6F83", red_bright = "#EB5D9D",
          green = "#75B54B", green_bright = "#A6D883", yellow = "#F28931", yellow_bright = "#FAB93E",
          blue = "#999FCD", blue_bright = "#B8BDE0", magenta = "#B78FBF", magenta_bright = "#CFAFD6",
          cyan = "#13AEA3", cyan_bright = "#4FD1C5", white = "#B69D93", white_bright = "#DFEED5",
        }
      end,
      on_highlights = function(hl, c)
        hl.CursorLineNr = { fg = c.blue, bold = true }
        hl.Comment = { fg = c.comment, italic = true }
        hl.Keyword = { fg = c.blue, italic = true }
        hl.String = { fg = c.yellow }
        hl.Function = { fg = c.cyan }
        hl.SnacksDashboardHeader = { fg = c.blue }
        hl.SnacksDashboardKey = { fg = c.yellow }
        hl.SnacksDashboardIcon = { fg = c.teal }
      end,
    },
  },
  {
    "LazyVim/LazyVim",
    opts = {
      colorscheme = "tokyonight",
      -- 40C3 block logo on the dashboard
    },
  },
  {
    "folke/snacks.nvim",
    opts = {
      dashboard = {
        preset = {
          header = [[
██╗  ██╗ ██████╗  ██████╗██████╗
██║  ██║██╔═████╗██╔════╝╚════██╗
███████║██║██╔██║██║      █████╔╝
╚════██║████╔╝██║██║      ╚═══██╗
     ██║╚██████╔╝╚██████╗██████╔╝
     ╚═╝ ╚═════╝  ╚═════╝╚═════╝
      MODEL CITIZENS · nvim]],
        },
      },
    },
  },
}
