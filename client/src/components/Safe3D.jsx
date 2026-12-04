import { Component } from 'react'

// Filet de sécurité de la 3D : si WebGL ou un modèle plante, on affiche la version 2D au lieu d'une page blanche.
export default class Safe3D extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error) { this.props.onFailure?.(); console.warn('3D indisponible, repli 2D :', error?.message) }
  render() { return this.state.failed ? this.props.fallback ?? null : this.props.children }
}
