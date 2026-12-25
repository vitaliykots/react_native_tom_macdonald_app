import {Pressable, StyleSheet, Text, View} from 'react-native';

export const ErrorView = ({message = 'Could not load the data', onRetry}) => (
  <View style={styles.container}>
    <Text style={styles.message}>{message}</Text>
    <Pressable onPress={onRetry} style={styles.button}>
      <Text style={styles.button_text}>TRY AGAIN</Text>
    </Pressable>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  message: {color: 'lightgray', fontSize: 17, textAlign: 'center'},
  button: {
    backgroundColor: 'white',
    borderRadius: 5,
    marginTop: 15,
    padding: 10,
  },
  button_text: {color: 'black'},
});
