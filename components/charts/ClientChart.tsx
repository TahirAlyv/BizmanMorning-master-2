import { getClientSales } from "@/app/db/database";
import { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { VictoryPie } from 'victory-native';

export default function ClientChart({ clients }: any) {
    const [chartData, setChartData] = useState<any[]>([]);
    const [selectedSlice, setSelectedSlice] = useState<any>(null);
    const [modalVisible, setModalVisible] = useState(false);

    const handleSlicePress = (datum: any) => {
        setSelectedSlice(datum);
        setModalVisible(true);
    };

    const getClientSalesAsync = (clientId: number) => {
        return new Promise<any[]>((resolve) => {
            getClientSales(clientId, (sales) => resolve(sales));
        });
    };

    

    const loadClients = async () => {
        const data: any[] = [];

        for (let client of clients) {
            const sales = await getClientSalesAsync(client.id);
            const totalAmount = sales.reduce((sum, s) => sum + s.amount, 0);

            if (totalAmount > 0) {
                data.push({ x: client.name, y: totalAmount,sales: sales});
   
            }
        }
        console.log('hello',chartData)
        setChartData(data);
    };

    useEffect(() => {
        (async () => {
            await loadClients();
        })();
    }, [clients]);

    if (chartData.length === 0) {
        return <Text style={{ textAlign: 'center', fontSize: 18, fontWeight: 'bold' }}>No data available</Text>
    }

return (
<View style={{ margin: 16 }}>
    <VictoryPie
        data={chartData}
        colorScale={"qualitative"}
        labels={({ datum }) => `${datum.x}: ${datum.y}`}
        style={{ labels: { fontSize: 12, padding: 10 } }}
        width={350}
        height={350}
        events={[{
            target: "data",
            eventHandlers: {
                onPressIn: (evt, clickedProps) => {
                    handleSlicePress(clickedProps.datum);
                }
            }
        }]}
    />

    <Modal
    visible={modalVisible}
    transparent
    animationType="slide"
    onRequestClose={() => setModalVisible(false)}
    >
      <View style={styles.modalBackground}>
        <View style={styles.modalContent}>
          <Text style={{ fontWeight: 'bold', fontSize: 18 }}>
            {selectedSlice?.x} Sales
          </Text>
          <Text>Total Amount: {selectedSlice?.y}</Text>   
          <ScrollView style={{ maxHeight: 200, marginTop: 10 }}>
            {selectedSlice?.sales?.map((s: any) => (
              <View
                key={s.id}
                style={{
                  marginVertical: 5,
                  padding: 8,
                  backgroundColor: "#eee",
                  borderRadius: 6,
                }}
              >
                <Text>Amount: {s.amount}</Text>
                <Text>Date: {s.date}</Text>
              </View>
            ))}
          </ScrollView>
        
          <Pressable
            onPress={() => setModalVisible(false)}
            style={styles.closeButton}
          >
            <Text style={{ color: "white" }}>Close</Text>
                </Pressable>
                </View>
             </View>
    </Modal>
</View>
    );
}



const styles = StyleSheet.create({
    modalBackground: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 10,
        width: '80%',
        alignItems: 'center',
    },
    closeButton: {
        marginTop: 20,
        backgroundColor: '#2196F3',
        padding: 10,
        borderRadius: 5,
    }
});