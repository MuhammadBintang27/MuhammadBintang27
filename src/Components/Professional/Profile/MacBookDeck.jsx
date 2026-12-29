import { play } from '../../Elements/sound';

// The keyboard half of the profile's MacBook, tipped towards the viewer. Sizes are
// in cqw, so it needs a size container (the laptop) around it.

const keys = (text) => text.split(' ').map((label) => [label]);

// [label, width]; a plain key is 1 wide, and every row adds up to 14.5.
const ROWS = [
  [['esc', 1.5], ...keys('F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12'), ['']],
  [...keys('` 1 2 3 4 5 6 7 8 9 0 - ='), ['delete', 1.5]],
  [['tab', 1.5], ...keys('Q W E R T Y U I O P [ ] \\')],
  [['caps', 1.75], ...keys("A S D F G H J K L ; '"), ['return', 1.75]],
  [['shift', 2.25], ...keys('Z X C V B N M , . /'), ['shift', 2.25]],
  [...keys('fn ⌃ ⌥'), ['⌘', 1.25], ['space', 5], ['⌘', 1.25], ['⌥'], ['←'], ['↑↓'], ['→']],
];

const KEY =
  'flex min-w-0 items-center justify-center rounded-[0.6cqw] bg-[linear-gradient(180deg,#1d1d20,#111113)] shadow-[inset_0_0.12cqw_0_rgba(255,255,255,0.14)]';

const press = () => play('key');

const Key = ({ label, width = 1 }) =>
  label === '↑↓' ? (
    <span className="flex min-w-0 flex-col gap-[0.25cqw]" style={{ flex: `${width} 1 0` }}>
      {['↑', '↓'].map((arrow) => (
        <span key={arrow} onPointerEnter={press} className={`${KEY} flex-1 text-[0.9cqw] leading-none`}>
          {arrow}
        </span>
      ))}
    </span>
  ) : (
    <span data-key={label} onPointerEnter={press} className={`${KEY} ${label.length > 1 ? 'text-[1.05cqw]' : 'text-[1.7cqw]'}`} style={{ flex: `${width} 1 0` }}>
      {label !== 'space' && label}
    </span>
  );

const Speaker = () => (
  <span className="w-[4.5cqw] bg-[radial-gradient(circle,rgba(0,0,0,0.55)_0.17cqw,transparent_0.2cqw)] bg-[length:0.62cqw_0.62cqw]" />
);

const MacBookDeck = () => (
  <div aria-hidden="true" className="h-[18cqw] select-none [perspective:260cqw]">
    <div className="relative h-[44cqw] w-full origin-top rounded-b-[3cqw] border-b-[0.7cqw] border-[#a5a5aa] bg-[linear-gradient(180deg,#3c3c40,#5d5d62_45%,#74747a)] pt-[1.8cqw] [transform:rotateX(66deg)]">
      <div className="flex justify-center gap-[1.8cqw]">
        <Speaker />
        <div className="flex h-[24cqw] w-[80cqw] flex-col gap-[0.5cqw] rounded-[1cqw] bg-[#08080a] p-[0.5cqw] text-[#e8e6e0]/85">
          {ROWS.map((row, r) => (
            <div key={r} className="flex flex-1 gap-[0.5cqw]">
              {row.map(([label, width], i) => (
                <Key key={i} label={label} width={width} />
              ))}
            </div>
          ))}
        </div>
        <Speaker />
      </div>
      <div className="mx-auto mt-[1.4cqw] h-[14cqw] w-[42cqw] rounded-[1.2cqw] border border-[#4a4a4e] bg-[linear-gradient(180deg,#646469,#7b7b81)]" />
      {/* The dip for lifting the lid */}
      <span className="absolute -bottom-[0.7cqw] left-1/2 h-[0.7cqw] w-[13cqw] -translate-x-1/2 rounded-t-[0.7cqw] bg-[#55555a]" />
    </div>
  </div>
);

export default MacBookDeck;
