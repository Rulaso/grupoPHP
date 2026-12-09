<?php

class Mensaje{
    public static function buscarMensaje($mensajeID, $db){
        return $db->query("SELECT enviado_por FROM mensaje WHERE id = $mensajeID")->fetch(PDO::FETCH_ASSOC);
    }

    public static function eliminarMensaje($mensajeID, $db){
        $db->query("DELETE FROM mensaje WHERE id = $mensajeID");
    }

    public static function contarMensajes($chatID, $db){
        return $db->query("SELECT COUNT(*) FROM mensaje
        WHERE chat_id = $chatID")->fetchColumn();
    }

    public static function subirMensaje($mensaje, $creadoID, $chatID, $db){
        $consulta = $db->prepare("INSERT INTO mensaje (chat_id, enviado_por, texto)
        VALUES (:chat_id, :enviado_por, :texto)");

        $consulta->execute([
            'chat_id' => $chatID,
            'enviado_por' => $creadoID,
            'texto' => $mensaje
        ]);
    }

    public static function buscarCreador($chatID, $db){
        return $db->query("SELECT enviado_por FROM mensaje
        WHERE chat_id = $chatID ORDER BY created_at ASC, id ASC
        LIMIT 1")->fetch(PDO::FETCH_ASSOC);
    }
}