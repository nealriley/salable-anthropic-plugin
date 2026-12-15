# Start-up for the Salable terminal. Keeps your usual settings and marks the prompt.
[ -f "$HOME/.bashrc" ] && . "$HOME/.bashrc"
PS1='\[\e[1;32m\]salable\[\e[0m\] \W\$ '
