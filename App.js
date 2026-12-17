import { useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useState } from 'react';
import { Button, ScrollView, StyleSheet, Text, View } from 'react-native';

const SOURCES = {
  'no uuid box': require('./assets/frag-no-c2pa.mp4'),
  '8 KB uuid box before moov': require('./assets/frag-c2pa-before-moov.mp4'),
};

export default function App() {
  const [lines, setLines] = useState([]);
  const log = (s) => {
    console.log(`[repro] ${s}`);
    setLines((l) => [...l.slice(-14), s]);
  };
  const player = useVideoPlayer(null);

  useEventListener(player, 'sourceLoad', ({ duration, availableVideoTracks }) =>
    log(`sourceLoad duration=${duration.toFixed(2)} videoTracks=${availableVideoTracks.length}`));
  useEventListener(player, 'statusChange', ({ status, error }) =>
    log(`status=${status}${error ? ` error=${error.message}` : ''}`));
  useEventListener(player, 'playToEnd', () => log(`playToEnd currentTime=${player.currentTime.toFixed(2)}`));

  const play = (name) => {
    log(`--- ${name}`);
    player.replace(SOURCES[name]);
    player.play();
  };

  return (
    <View style={styles.container}>
      <VideoView player={player} style={styles.video} />
      {Object.keys(SOURCES).map((name) => (
        <Button key={name} title={name} onPress={() => play(name)} />
      ))}
      <ScrollView style={styles.log}>
        {lines.map((l, i) => <Text key={i}>{l}</Text>)}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60, padding: 16, gap: 8 },
  video: { width: '100%', aspectRatio: 16 / 9, backgroundColor: 'black' },
  log: { flex: 1 },
});
