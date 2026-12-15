# Start-up for the practice pane. Keeps your usual settings and marks the prompt.
[ -f "$HOME/.bashrc" ] && . "$HOME/.bashrc"
PS1='\[\e[1;32m\]practice\[\e[0m\] \W\$ '
