# 40C3 Model Citizens for ranger. Uses ANSI colours, which the 40C3 terminal themes map to:
# 0 dark green, 1 rose, 2 green, 3 orange, 4 lavender, 5 purple, 6 teal, 8 dim green, 10 light green, 11 amber, 14 bright teal
from ranger.gui.colorscheme import ColorScheme
from ranger.gui.color import default, normal, bold, reverse, dim, default_colors

GREEN, LGREEN, DIM, DARK, TEAL, TEAL2, AMBER, ORANGE, ROSE, PINK, LAV, PURPLE, FG = 2, 10, 8, 0, 6, 14, 11, 3, 1, 9, 4, 5, 15


class Scheme(ColorScheme):
    progress_bar_color = GREEN

    def use(self, context):
        fg, bg, attr = default_colors

        if context.reset:
            return default_colors

        if context.in_browser:
            if context.selected:
                attr = reverse
            if context.empty or context.error:
                fg = ROSE
            if context.border:
                fg = DARK
            if context.media:
                fg = PURPLE if context.image else LAV
            if context.container:
                fg = ORANGE
            if context.directory:
                attr |= bold
                fg = GREEN
            elif context.executable and not any((context.media, context.container, context.fifo, context.socket)):
                attr |= bold
                fg = AMBER
            if context.socket or context.fifo or context.device:
                fg = PINK
                attr |= bold
            if context.link:
                fg = TEAL if context.good else ROSE
            if context.tag_marker and not context.selected:
                attr |= bold
                fg = AMBER
            if not context.selected and (context.cut or context.copied):
                fg = DIM
                attr |= dim
            if context.main_column:
                if context.selected:
                    attr |= bold
                if context.marked:
                    attr |= bold
                    fg = AMBER
            if context.badinfo:
                fg = ROSE if attr & reverse else ROSE

            if context.inactive_pane:
                fg = DIM

        elif context.in_titlebar:
            if context.hostname:
                fg = ROSE if context.bad else GREEN
                attr |= bold
            elif context.directory:
                fg = LGREEN
            elif context.tab:
                if context.good:
                    fg, bg = 16, GREEN
            elif context.link:
                fg = TEAL

        elif context.in_statusbar:
            if context.permissions:
                fg = GREEN if context.good else ROSE if context.bad else fg
            if context.marked:
                attr |= bold | reverse
                fg = AMBER
            if context.frozen:
                attr |= bold | reverse
                fg = TEAL
            if context.message:
                if context.bad:
                    attr |= bold
                    fg = ROSE
            if context.loaded:
                bg = self.progress_bar_color
            if context.vcsinfo:
                fg = TEAL
                attr &= ~bold
            if context.vcscommit:
                fg = AMBER
                attr &= ~bold
            if context.vcsdate:
                fg = DIM
                attr &= ~bold

        if context.text:
            if context.highlight:
                attr |= reverse

        if context.in_taskview:
            if context.title:
                fg = GREEN
            if context.selected:
                attr |= reverse
            if context.loaded:
                if context.selected:
                    fg = self.progress_bar_color
                else:
                    bg = self.progress_bar_color

        if context.vcsfile and not context.selected:
            attr &= ~bold
            if context.vcsconflict:
                fg = ROSE
            elif context.vcsuntracked:
                fg = DIM
            elif context.vcschanged:
                fg = AMBER
            elif context.vcsunknown:
                fg = ROSE
            elif context.vcsstaged:
                fg = GREEN
            elif context.vcssync:
                fg = GREEN
            elif context.vcsignored:
                fg = DARK

        elif context.vcsremote and not context.selected:
            attr &= ~bold
            if context.vcssync or context.vcsnone:
                fg = GREEN
            elif context.vcsbehind:
                fg = ROSE
            elif context.vcsahead:
                fg = TEAL
            elif context.vcsdiverged:
                fg = PINK
            elif context.vcsunknown:
                fg = ROSE

        return fg, bg, attr
