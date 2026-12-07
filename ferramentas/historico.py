"""Histórico de estados PDF; snapshots completos evitam operações impossíveis de inverter."""
class Historico:
    def __init__(self, initial: bytes, limit: int=20):
        self._states=[initial]; self._cursor=0; self.limit=limit
    def push(self, state: bytes):
        del self._states[self._cursor+1:]
        self._states.append(state)
        if len(self._states)>self.limit+1: self._states.pop(0)
        self._cursor=len(self._states)-1
    def undo(self):
        if self._cursor==0: return None
        self._cursor-=1; return self._states[self._cursor]
    def redo(self):
        if self._cursor>=len(self._states)-1: return None
        self._cursor+=1; return self._states[self._cursor]
    @property
    def can_undo(self): return self._cursor>0
    @property
    def can_redo(self): return self._cursor<len(self._states)-1
