@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Editor de Portfolios Escolares em PDF
set "ROOT=%~dp0"
set "VENV=%ROOT%.venv"

echo ================================================
echo    Editor de Portfolios Escolares em PDF
echo ================================================

if not exist "%VENV%\Scripts\python.exe" (
    echo [1/3] Criando ambiente Python do aplicativo...
    where py >nul 2>nul
    if not errorlevel 1 (
        py -3 -m venv "%VENV%"
    ) else (
        where python >nul 2>nul
        if errorlevel 1 goto :no_python
        python -m venv "%VENV%"
    )
    if errorlevel 1 goto :venv_error
)

echo [2/3] Verificando bibliotecas necessarias...
"%VENV%\Scripts\python.exe" -m pip install --disable-pip-version-check -r "%ROOT%requirements.txt"
if errorlevel 1 goto :pip_error

echo [3/3] Iniciando o editor...
"%VENV%\Scripts\python.exe" "%ROOT%main.py"
if errorlevel 1 goto :app_error
goto :end

:no_python
echo ERRO: Python 3 nao foi encontrado neste computador.
echo Instale o Python 3 em https://www.python.org/downloads/windows/ e marque "Add Python to PATH".
goto :pause_error
:venv_error
echo ERRO: Nao foi possivel criar o ambiente virtual. Verifique sua instalacao do Python e as permissoes desta pasta.
goto :pause_error
:pip_error
echo ERRO: Falha ao instalar as dependencias. Verifique a conexao com a internet e tente novamente.
goto :pause_error
:app_error
echo ERRO: O aplicativo foi encerrado com erro. Veja as mensagens acima.
goto :pause_error
:pause_error
echo.
pause
:end
endlocal
