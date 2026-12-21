import { useEffect, useReducer, type Dispatch } from 'react'
import type { BudgetState } from '../domain/types'
import { budgetReducer, type BudgetAction } from './reducer'
import { loadState, saveState } from './storage'

export interface BudgetStore {
  readonly state: BudgetState
  readonly dispatch: Dispatch<BudgetAction>
}

/** Estado del administrador, persistido en localStorage en cada cambio. */
export function useBudgetStore(): BudgetStore {
  const [state, dispatch] = useReducer(budgetReducer, undefined, () => loadState())
  useEffect(() => saveState(state), [state])
  return { state, dispatch }
}
