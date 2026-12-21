import { lazy } from "react";
// ============================================================
// App Router — Maps appId to component
// ============================================================

const Calculator = lazy(() => import("./Calculator"));
const Calendar = lazy(() => import("./Calendar"));
const Notes = lazy(() => import("./Notes"));
const Todo = lazy(() => import("./Todo"));
const Clock = lazy(() => import("./Clock"));
const Spreadsheet = lazy(() => import("./Spreadsheet"));
const MusicPlayer = lazy(() => import("./MusicPlayer"));
const VideoPlayer = lazy(() => import("./VideoPlayer"));
const ImageViewer = lazy(() => import("./ImageViewer"));
const PhotoEditor = lazy(() => import("./PhotoEditor"));
const VoiceRecorder = lazy(() => import("./VoiceRecorder"));
const ScreenRecorder = lazy(() => import("./ScreenRecorder"));
const Minesweeper = lazy(() => import("./Minesweeper"));
const Snake = lazy(() => import("./Snake"));
const Tetris = lazy(() => import("./Tetris"));
const TicTacToe = lazy(() => import("./TicTacToe"));
const Game2048 = lazy(() => import("./Game2048"));
const Sudoku = lazy(() => import("./Sudoku"));
const Chess = lazy(() => import("./Chess"));
const Memory = lazy(() => import("./Memory"));
const Pong = lazy(() => import("./Pong"));
const Solitaire = lazy(() => import("./Solitaire"));
const JsonFormatter = lazy(() => import("./JsonFormatter"));
const RegexTester = lazy(() => import("./RegexTester"));
const MarkdownPreview = lazy(() => import("./MarkdownPreview"));
const Base64Tool = lazy(() => import("./Base64Tool"));
const ColorPalette = lazy(() => import("./ColorPalette"));
const Drawing = lazy(() => import("./Drawing"));
const ColorPicker = lazy(() => import("./ColorPicker"));
const AsciiArt = lazy(() => import("./AsciiArt"));
const Reminders = lazy(() => import("./Reminders"));
const Whiteboard = lazy(() => import("./Whiteboard"));
const FlappyBird = lazy(() => import("./FlappyBird"));
import type { FC } from "react";

interface AppRouterProps {
  appId: string;
  windowId: string;
}

const AppRouter: FC<AppRouterProps> = ({ appId }) => {
  switch (appId) {
    case "calculator":
      return <Calculator />;
    case "calendar":
      return <Calendar />;
    case "notes":
      return <Notes />;
    case "todo":
      return <Todo />;
    case "clock":
      return <Clock />;
    case "spreadsheet":
      return <Spreadsheet />;
    case "musicplayer":
      return <MusicPlayer />;
    case "videoplayer":
      return <VideoPlayer />;
    case "imageviewer":
      return <ImageViewer />;
    case "photoeditor":
      return <PhotoEditor />;
    case "voicerecorder":
      return <VoiceRecorder />;
    case "screenrecorder":
      return <ScreenRecorder />;
    case "minesweeper":
      return <Minesweeper />;
    case "snake":
      return <Snake />;
    case "tetris":
      return <Tetris />;
    case "tictactoe":
      return <TicTacToe />;
    case "game2048":
      return <Game2048 />;
    case "sudoku":
      return <Sudoku />;
    case "chess":
      return <Chess />;
    case "memory":
      return <Memory />;
    case "pong":
      return <Pong />;
    case "solitaire":
      return <Solitaire />;
    case "jsonformatter":
      return <JsonFormatter />;
    case "regextester":
      return <RegexTester />;
    case "markdownpreview":
      return <MarkdownPreview />;
    case "base64tool":
      return <Base64Tool />;
    case "colorpalette":
      return <ColorPalette />;
    case "drawing":
      return <Drawing />;
    case "colorpicker":
      return <ColorPicker />;
    case "asciiart":
      return <AsciiArt />;
    case "reminders":
      return <Reminders />;
    case "whiteboard":
      return <Whiteboard />;
    case "flappybird":
      return <FlappyBird />;
    default:
      return <div>Unknown application</div>;
  }
};

export default AppRouter;
