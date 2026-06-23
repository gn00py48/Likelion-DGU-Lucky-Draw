import type { CSSProperties } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';

type DrawState = 'ready' | 'drawing' | 'flashing' | 'winner';

type BackgroundSet = {
  ready: string;
  complete: string;
};

const PARTICIPANTS_FILE = '/participants.txt';
const DRAWING_DURATION_MS = 900;
const FLASH_DURATION_MS = 650;

const BACKGROUND_SETS: BackgroundSet[] = [
  {
    ready: '/background.png',
    complete: '/background_complete.png',
  },
  {
    ready: '/backgroung_ver2.png',
    complete: '/backgroung_ver2_complete.png',
  },
];

function parseParticipants(text: string) {
  return text
    .split(/\r?\n/)
    .map((name) => name.trim())
    .filter((name) => name.length > 0 && !name.startsWith('#'));
}

function pickRandomName(names: string[]) {
  const index = pickCryptoRandomIndex(names.length);
  return names[index];
}

function pickCryptoRandomIndex(length: number) {
  const randomValues = new Uint32Array(1);
  const maxValidValue = Math.floor(0x100000000 / length) * length - 1;

  let randomValue: number;

  do {
    window.crypto.getRandomValues(randomValues);
    randomValue = randomValues[0];
  } while (randomValue > maxValidValue);

  return randomValue % length;
}

export default function App() {
  const [participants, setParticipants] = useState<string[]>([]);
  const [drawState, setDrawState] = useState<DrawState>('ready');
  const [backgroundIndex, setBackgroundIndex] = useState(0);
  const [winner, setWinner] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(PARTICIPANTS_FILE)
      .then((response) => {
        if (!response.ok) {
          throw new Error('참가자 명단을 불러오지 못했습니다.');
        }

        return response.text();
      })
      .then((text) => {
        const names = parseParticipants(text);

        if (names.length === 0) {
          throw new Error('참가자 명단에 이름을 한 명 이상 입력해주세요.');
        }

        setParticipants(names);
      })
      .catch((unknownError) => {
        const message =
          unknownError instanceof Error
            ? unknownError.message
            : '알 수 없는 오류가 발생했습니다.';

        setError(message);
      });
  }, []);

  const participantLabel = useMemo(() => {
    if (participants.length === 0) {
      return '명단 준비 중';
    }

    return `${participants.length}명 참여`;
  }, [participants.length]);

  const backgroundImage =
    drawState === 'winner'
      ? BACKGROUND_SETS[backgroundIndex].complete
      : BACKGROUND_SETS[backgroundIndex].ready;

  const shellStyle = {
    '--background-image': `url("${backgroundImage}")`,
  } as CSSProperties;

  const handleDraw = useCallback(() => {
    if (participants.length === 0 || drawState === 'drawing' || drawState === 'flashing') {
      return;
    }

    setError('');
    setWinner('');
    setDrawState('drawing');

    window.setTimeout(() => {
      setDrawState('flashing');
    }, DRAWING_DURATION_MS);

    window.setTimeout(() => {
      setWinner(pickRandomName(participants));
      setDrawState('winner');
    }, DRAWING_DURATION_MS + FLASH_DURATION_MS);
  }, [drawState, participants]);

  const handleReset = useCallback(() => {
    setWinner('');
    setDrawState('ready');
    setBackgroundIndex((currentIndex) => (currentIndex + 1) % BACKGROUND_SETS.length);
  }, []);

  const isBusy = drawState === 'drawing' || drawState === 'flashing';

  return (
    <main className="app-shell" style={shellStyle}>
      {drawState === 'flashing' ? <div className="screen-flash" aria-hidden="true" /> : null}
      <section className="draw-stage" aria-live="polite">
        {drawState !== 'winner' ? (
          <>
            <div className="stage-copy">
              <p className="event-label">{participantLabel}</p>
              <h1>Lucky Draw</h1>
              <p className="stage-subtitle">몬스터볼을 눌러 당첨자를 뽑아주세요.</p>
            </div>

            <button
              className={`pokeball-button ${drawState === 'drawing' ? 'is-drawing' : ''} ${
                drawState === 'flashing' ? 'is-flashing' : ''
              }`}
              type="button"
              onClick={handleDraw}
              disabled={participants.length === 0 || isBusy}
              aria-label="랜덤 추첨 시작"
            >
              <span className="pokeball-flash" />
              <span className="pokeball-top" />
              <span className="pokeball-band" />
              <span className="pokeball-center" />
              <span className="pokeball-bottom" />
            </button>

            {error ? <p className="notice">{error}</p> : null}
          </>
        ) : (
          <div className="winner-view">
            <p className="event-label">축하합니다</p>
            <h1>{winner}</h1>
            <p className="stage-subtitle">이번 러키드로우의 당첨자입니다.</p>
            <button className="reset-button" type="button" onClick={handleReset}>
              다시 뽑기
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
