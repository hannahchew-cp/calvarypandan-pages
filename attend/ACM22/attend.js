function padZeros(n) {
  return n.padStart(2, "0");
}

function submitToAPI(e) {
  e.preventDefault();
  var endpoint = "https://attend-api.calvarypandan.sg.disabled.invalid";
  var data = getData();
  console.log(data);
  $.ajax({
    type: "POST",
    url: endpoint,
    dataType: "json",
    crossDomain: "true",
    contentType: "application/json; charset=utf-8",
    data: JSON.stringify(data),
    success: function(data) {
      console.log(data);
      $("#response").show();
      if (data['status'] == "success") {
        $('#response').attr("class", "alert alert-success");
        $('#failureHelp').attr("class", "alert alert-info");
        postSuccess();
      } else if (data['status'] == 'info') {
        $('#response').attr("class", "alert alert-info");
        $('#failureHelp').attr("class", "alert alert-info");
        postSuccess();
      } else if (data['status'] == 'warning') {
        $('#response').attr("class", "alert alert-warning");
        $('#failureHelp').attr("class", "alert alert-warning");
      } else {
        $('#response').attr("class", "alert alert-danger");
        $('#failureHelp').attr("class", "alert alert-warning");
      }
      $("#response").html(data["msg"]);
      $("html, body").animate({scrollTop: 0}, 1000);
    },
    error: function(xhr, ajaxOptions, thrownError) {
      $("#response").show();
      $('#response').attr("class", "alert alert-danger");
      if (xhr.status == "error") {
        $("#response").html('Server Error experienced. Please wait a while before trying again. Please look out for further instructions.');
      } else {
        $("#response").html('Failure submitting data (' + xhr.status + '). Please check your internet connection, or try again after waiting a short period.');
      }
      $('#failureHelp').attr("class", "alert alert-warning");
      $("html, body").animate({scrollTop: 0}, 1000);
    }
  })
}

function findGetParameter(parameterName) {
    var result = null,
        tmp = [];
    var items = location.search.substr(1).split("&");
    for (var index = 0; index < items.length; index++) {
        tmp = items[index].split("=");
        if (tmp[0] === parameterName) result = decodeURIComponent(tmp[1]);
    }
    return result;
}
