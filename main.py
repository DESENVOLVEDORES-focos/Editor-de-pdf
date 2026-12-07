import sys
from PySide6.QtWidgets import QApplication
from interface.main_window import JanelaPrincipal

def main():
    app=QApplication(sys.argv)
    app.setApplicationName('Editor de Portfólios')
    window=JanelaPrincipal(); window.show()
    return app.exec()

if __name__ == '__main__':
    raise SystemExit(main())
